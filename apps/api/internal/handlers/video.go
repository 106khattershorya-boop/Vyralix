package handlers

import (
	"bytes"
	"context"
	"encoding/json"
	"errors"
	"io"
	"log"
	"net/http"
	"path/filepath"
	"strings"
	"time"

	db "github.com/106khattershorya-boop/Vyralix/apps/api/db/generated"
	"github.com/106khattershorya-boop/Vyralix/apps/api/internal/ai"
	"github.com/106khattershorya-boop/Vyralix/apps/api/internal/repository"
	"github.com/jackc/pgx/v5/pgtype"
	"github.com/jackc/pgx/v5/pgxpool"
)

const (
	maxUploadSize  = 100 << 20
	maxRequestSize = maxUploadSize + (1 << 20)
	maxMemory      = 10 << 20
)

type VideoStorage interface {
	Save(src io.Reader, extension string) (string, int64, error)
	Delete(path string) error
}

type VideoHandler struct {
	pool    *pgxpool.Pool
	storage VideoStorage
	ai      *ai.Client
}

func NewVideoHandler(
	pool *pgxpool.Pool,
	storage VideoStorage,
) *VideoHandler {
	return &VideoHandler{
		pool:    pool,
		storage: storage,
		ai:      ai.NewClient(),
	}
}

type uploadResponse struct {
	VideoID    string          `json:"video_id"`
	AnalysisID string          `json:"analysis_id"`
	Filename   string          `json:"filename"`
	SizeBytes  int64           `json:"size_bytes"`
	Status     string          `json:"status"`
	Analysis   json.RawMessage `json:"analysis,omitempty"`
}

type errorResponse struct {
	Error string `json:"error"`
}

func (h *VideoHandler) Upload(w http.ResponseWriter, r *http.Request) {
	r.Body = http.MaxBytesReader(w, r.Body, maxRequestSize)

	if err := r.ParseMultipartForm(maxMemory); err != nil {
		var maxBytesErr *http.MaxBytesError

		if errors.As(err, &maxBytesErr) {
			writeError(w, http.StatusRequestEntityTooLarge,
				"Upload exceeds the maximum allowed size")
			return
		}

		writeError(w, http.StatusBadRequest, "Invalid multipart upload")
		return
	}

	if r.MultipartForm != nil {
		defer r.MultipartForm.RemoveAll()
	}

	file, header, err := r.FormFile("video")
	if err != nil {
		writeError(w, http.StatusBadRequest,
			"A video file is required in the 'video' field")
		return
	}
	defer file.Close()

	if header.Size <= 0 {
		writeError(w, http.StatusBadRequest, "Uploaded file is empty")
		return
	}

	if header.Size > maxUploadSize {
		writeError(w, http.StatusRequestEntityTooLarge,
			"Video must be 100 MB or smaller")
		return
	}

	filename := filepath.Base(header.Filename)
	extension := strings.ToLower(filepath.Ext(filename))

	if extension != ".mp4" &&
		extension != ".mov" &&
		extension != ".webm" {
		writeError(w, http.StatusBadRequest,
			"Only MP4, MOV and WebM videos are supported")
		return
	}

	// Validate the actual file signature.
	signature := make([]byte, 512)
	n, readErr := file.Read(signature)

	if readErr != nil && readErr != io.EOF {
		writeError(w, http.StatusBadRequest,
			"Could not read uploaded video")
		return
	}

	signature = signature[:n]

	if _, err := file.Seek(0, io.SeekStart); err != nil {
		writeError(w, http.StatusInternalServerError,
			"Could not process uploaded video")
		return
	}

	mimeType, valid := detectVideoType(signature, extension)
	if !valid {
		writeError(w, http.StatusBadRequest,
			"File content does not match a supported video format")
		return
	}

	// Save the original video temporarily.
	storagePath, size, err := h.storage.Save(file, extension)
	if err != nil {
		writeError(w, http.StatusInternalServerError,
			"Could not temporarily save video")
		return
	}

	// Always delete the temporary video when this handler returns.
	defer func() {
		if err := h.storage.Delete(storagePath); err != nil {
			log.Printf("temporary video cleanup failed: %v", err)
		}
	}()

	if size <= 0 || size > maxUploadSize {
		writeError(w, http.StatusBadRequest, "Invalid video file size")
		return
	}

	// Create video metadata and analysis records.
	tx, err := h.pool.Begin(r.Context())
	if err != nil {
		writeError(w, http.StatusInternalServerError,
			"Could not start database transaction")
		return
	}
	defer tx.Rollback(context.Background())

	videoRepo := repository.NewVideoRepository(tx)
	analysisRepo := repository.NewAnalysisRepository(tx)

	video, err := videoRepo.Create(
		r.Context(),
		db.CreateVideoParams{
			OriginalFilename: filename,
			MimeType:         mimeType,
			SizeBytes:        size,
		},
	)
	if err != nil {
		writeError(w, http.StatusInternalServerError,
			"Could not save video metadata")
		return
	}

	analysis, err := analysisRepo.Create(r.Context(), video.ID)
	if err != nil {
		writeError(w, http.StatusInternalServerError,
			"Could not create analysis record")
		return
	}

	if err := analysisRepo.Start(r.Context(), analysis.ID); err != nil {
		writeError(w, http.StatusInternalServerError,
			"Could not start analysis")
		return
	}

	if err := tx.Commit(r.Context()); err != nil {
		writeError(w, http.StatusInternalServerError,
			"Could not commit analysis records")
		return
	}

	// Use the connection pool after committing the transaction.
	analysisRepo = repository.NewAnalysisRepository(h.pool)

	analysisFinalized := false
	failureMessage := "Analysis interrupted before completion."

	defer func() {
		if !analysisFinalized {
			h.markAnalysisFailed(
				analysisRepo,
				analysis.ID,
				failureMessage,
			)
		}
	}()

	// Send the temporary video to Python.
	analysisJSON, err := h.ai.Analyze(
		r.Context(),
		storagePath,
		filename,
	)
	if err != nil {
		failureMessage = err.Error()

		writeError(w, http.StatusBadGateway,
			"AI video analysis failed")
		return
	}

	// Extract the transcript from the Python response.
	var result struct {
		Transcription struct {
			FullText string `json:"full_text"`
		} `json:"transcription"`
	}

	if err := json.Unmarshal(analysisJSON, &result); err != nil {
		failureMessage = err.Error()

		writeError(w, http.StatusBadGateway,
			"Could not parse AI analysis")
		return
	}

	// Persist the transcript and complete analysis JSON.
	saveCtx, cancel := context.WithTimeout(
		context.Background(),
		10*time.Second,
	)
	defer cancel()

	if err := analysisRepo.Complete(
		saveCtx,
		analysis.ID,
		result.Transcription.FullText,
		bytes.TrimSpace(analysisJSON),
	); err != nil {
		failureMessage = err.Error()

		writeError(w, http.StatusInternalServerError,
			"Could not save analysis results")
		return
	}

	analysisFinalized = true

	writeJSON(w, http.StatusOK, uploadResponse{
		VideoID:    video.ID.String(),
		AnalysisID: analysis.ID.String(),
		Filename:   filename,
		SizeBytes:  size,
		Status:     "completed",
		Analysis:   analysisJSON,
	})
}

func (h *VideoHandler) markAnalysisFailed(
	repo *repository.AnalysisRepository,
	id pgtype.UUID,
	message string,
) {
	ctx, cancel := context.WithTimeout(
		context.Background(),
		5*time.Second,
	)
	defer cancel()

	if err := repo.Fail(ctx, id, message); err != nil {
		log.Printf("could not mark analysis as failed: %v", err)
	}
}

func detectVideoType(signature []byte, extension string) (string, bool) {
	switch extension {
	case ".mp4", ".mov":
		if len(signature) >= 12 &&
			string(signature[4:8]) == "ftyp" {
			return "video/mp4", true
		}

	case ".webm":
		webmSignature := []byte{0x1A, 0x45, 0xDF, 0xA3}

		if len(signature) >= 4 &&
			bytes.Equal(signature[:4], webmSignature) {
			return "video/webm", true
		}
	}

	return "", false
}

func writeError(w http.ResponseWriter, status int, message string) {
	writeJSON(w, status, errorResponse{Error: message})
}

func writeJSON(w http.ResponseWriter, status int, data any) {
	w.Header().Set("Content-Type", "application/json")
	w.WriteHeader(status)
	_ = json.NewEncoder(w).Encode(data)
}

func (h *VideoHandler) List(w http.ResponseWriter, r *http.Request) {
	videoRepo := repository.NewVideoRepository(h.pool)

	ctx, cancel := context.WithTimeout(
		r.Context(),
		5*time.Second,
	)
	defer cancel()

	videos, err := videoRepo.List(ctx)
	if err != nil {
		writeError(
			w,
			http.StatusInternalServerError,
			"Could not retrieve videos",
		)
		return
	}

	if videos == nil {
		videos = []db.Video{}
	}

	writeJSON(w, http.StatusOK, map[string]any{
		"count":  len(videos),
		"videos": videos,
	})
}
