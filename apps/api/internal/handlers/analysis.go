package handlers

import (
	"context"
	"encoding/json"
	"errors"
	"net/http"
	"time"

	db "github.com/106khattershorya-boop/Vyralix/apps/api/db/generated"
	"github.com/106khattershorya-boop/Vyralix/apps/api/internal/repository"
	"github.com/go-chi/chi/v5"
	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgtype"
	"github.com/jackc/pgx/v5/pgxpool"
)

type AnalysisHandler struct {
	pool *pgxpool.Pool
}

func NewAnalysisHandler(pool *pgxpool.Pool) *AnalysisHandler {
	return &AnalysisHandler{
		pool: pool,
	}
}

type analysisResponse struct {
	ID           string          `json:"id"`
	VideoID      string          `json:"video_id"`
	Status       string          `json:"status"`
	Transcript   *string         `json:"transcript,omitempty"`
	Report       json.RawMessage `json:"report,omitempty"`
	ErrorMessage *string         `json:"error_message,omitempty"`
	StartedAt    *time.Time      `json:"started_at,omitempty"`
	CompletedAt  *time.Time      `json:"completed_at,omitempty"`
	CreatedAt    time.Time       `json:"created_at"`
}

func (h *AnalysisHandler) Get(w http.ResponseWriter, r *http.Request) {
	analysisID := chi.URLParam(r, "id")

	var id pgtype.UUID

	if err := id.Scan(analysisID); err != nil || !id.Valid {
		writeError(w, http.StatusBadRequest, "Invalid analysis ID")
		return
	}

	ctx, cancel := context.WithTimeout(r.Context(), 5*time.Second)
	defer cancel()

	analysisRepo := repository.NewAnalysisRepository(h.pool)

	analysis, err := analysisRepo.Get(ctx, id)
	if err != nil {
		if errors.Is(err, pgx.ErrNoRows) {
			writeError(w, http.StatusNotFound, "Analysis not found")
			return
		}

		writeError(w, http.StatusInternalServerError, "Could not retrieve analysis")
		return
	}

	response := analysisResponse{
		ID:        analysis.ID.String(),
		VideoID:   analysis.VideoID.String(),
		Status:    analysis.Status,
		CreatedAt: analysis.CreatedAt.Time,
	}

	if analysis.Transcript.Valid {
		response.Transcript = &analysis.Transcript.String
	}

	if len(analysis.Report) > 0 {
		response.Report = json.RawMessage(analysis.Report)
	}

	if analysis.ErrorMessage.Valid {
		response.ErrorMessage = &analysis.ErrorMessage.String
	}

	if analysis.StartedAt.Valid {
		response.StartedAt = &analysis.StartedAt.Time
	}

	if analysis.CompletedAt.Valid {
		response.CompletedAt = &analysis.CompletedAt.Time
	}

	writeJSON(w, http.StatusOK, response)
}

func (h *AnalysisHandler) ListByVideo(w http.ResponseWriter, r *http.Request) {
	videoID := chi.URLParam(r, "id")

	var id pgtype.UUID

	if err := id.Scan(videoID); err != nil || !id.Valid {
		writeError(w, http.StatusBadRequest, "Invalid video ID")
		return
	}

	ctx, cancel := context.WithTimeout(r.Context(), 5*time.Second)
	defer cancel()

	analysisRepo := repository.NewAnalysisRepository(h.pool)

	analyses, err := analysisRepo.ListByVideo(ctx, id)
	if err != nil {
		writeError(
			w,
			http.StatusInternalServerError,
			"Could not retrieve video analyses",
		)
		return
	}

	if analyses == nil {
		analyses = []db.Analysis{}
	}

	writeJSON(w, http.StatusOK, map[string]any{
		"video_id": videoID,
		"count":    len(analyses),
		"analyses": analyses,
	})
}
