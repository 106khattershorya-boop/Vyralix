package handlers

import (
	"bytes"
	"context"
	"encoding/json"
	"errors"
	"io"
	"net/http"
	"path/filepath"
	"strings"

	db "github.com/106khattershorya-boop/Vyralix/apps/api/db/generated"
	"github.com/106khattershorya-boop/Vyralix/apps/api/internal/repository"
	"github.com/jackc/pgx/v5/pgxpool"
)

const (
	maxUploadSize  = 100 << 20 // 100 MB
	maxRequestSize = maxUploadSize + (1 << 20)
	maxMemory      = 10 << 20 // 10 MB
)

type VideoStorage interface {
	Save(src io.Reader, extension string) (string, int64, error)
	Delete(path string) error
}

type VideoHandler struct {
	pool    *pgxpool.Pool
	storage VideoStorage
}

func NewVideoHandler(
	pool *pgxpool.Pool,
	storage VideoStorage,
) *VideoHandler {
	return &VideoHandler{
		pool:    pool,
		storage: storage,
	}
}

type uploadResponse struct {
	VideoID    string `json:"video_id"`
	AnalysisID string `json:"analysis_id"`
	Filename   string `json:"filename"`
	SizeBytes  int64  `json:"size_bytes"`
	Status     string `json:"status"`
}

type errorResponse struct {
	Error string `json:"error"`
}

func (h *VideoHandler) Upload(w http.ResponseWriter, r *http.Request) {
	// Limit the total multipart request size.
	r.Body = http.MaxBytesReader(w, r.Body, maxRequestSize)

	if err := r.ParseMultipartForm(maxMemory); err != nil {
		var maxBytesErr *http.MaxBytesError

		if errors.As(err, &maxBytesErr) {
			writeError(w, http.StatusRequestEntityTooLarge, "Upload exceeds the maximum allowed size")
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
		writeError(w, http.StatusBadRequest, "A video file is required in the 'video' field")
		return
	}
	defer file.Close()

	if header.Size <= 0 {
		writeError(w, http.StatusBadRequest, "Uploaded file is empty")
		return
	}

	if header.Size > maxUploadSize {
		writeError(w, http.StatusRequestEntityTooLarge, "Video must be 100 MB or smaller")
		return
	}

	// Validate the extension.
	extension := strings.ToLower(filepath.Ext(header.Filename))

	if extension != ".mp4" &&
		extension != ".mov" &&
		extension != ".webm" {
		writeError(w, http.StatusBadRequest, "Only MP4, MOV and WebM videos are supported")
		return
	}

	// Inspect the file signature instead of trusting its filename.
	signature := make([]byte, 512)
	n, readErr := file.Read(signature)

	if readErr != nil && readErr != io.EOF {
		writeError(w, http.StatusBadRequest, "Could not read uploaded video")
		return
	}

	signature = signature[:n]

	if _, err := file.Seek(0, io.SeekStart); err != nil {
		writeError(w, http.StatusInternalServerError, "Could not process uploaded video")
		return
	}

	mimeType, valid := detectVideoType(signature, extension)
	if !valid {
		writeError(w, http.StatusBadRequest, "File content does not match a supported video format")
		return
	}

	// Save the file locally.
	storagePath, size, err := h.storage.Save(file, extension)
	if err != nil {
		writeError(w, http.StatusInternalServerError, "Could not save video")
		return
	}

	// Remove the file if any database operation fails.
	cleanup := func() {
		_ = h.storage.Delete(storagePath)
	}

	if size <= 0 || size > maxUploadSize {
		cleanup()
		writeError(w, http.StatusBadRequest, "Invalid video file size")
		return
	}

	// Begin a transaction so video and analysis records are atomic.
	tx, err := h.pool.Begin(r.Context())
	if err != nil {
		cleanup()
		writeError(w, http.StatusInternalServerError, "Could not start database transaction")
		return
	}
	defer tx.Rollback(context.Background())

	videoRepo := repository.NewVideoRepository(tx)
	analysisRepo := repository.NewAnalysisRepository(tx)

	video, err := videoRepo.Create(r.Context(), db.CreateVideoParams{
		OriginalFilename: filepath.Base(header.Filename),
		StoragePath:      storagePath,
		MimeType:         mimeType,
		SizeBytes:        size,
	})
	if err != nil {
		cleanup()
		writeError(w, http.StatusInternalServerError, "Could not save video metadata")
		return
	}

	analysis, err := analysisRepo.Create(r.Context(), video.ID)
	if err != nil {
		cleanup()
		writeError(w, http.StatusInternalServerError, "Could not create analysis record")
		return
	}

	if err := tx.Commit(r.Context()); err != nil {
		cleanup()
		writeError(w, http.StatusInternalServerError, "Could not complete video upload")
		return
	}

	writeJSON(w, http.StatusCreated, uploadResponse{
		VideoID:    video.ID.String(),
		AnalysisID: analysis.ID.String(),
		Filename:   video.OriginalFilename,
		SizeBytes:  size,
		Status:     analysis.Status,
	})
}

func detectVideoType(signature []byte, extension string) (string, bool) {
	switch extension {
	case ".mp4", ".mov":
		if len(signature) >= 12 && string(signature[4:8]) == "ftyp" {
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
