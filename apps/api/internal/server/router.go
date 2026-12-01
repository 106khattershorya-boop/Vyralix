package server

import (
	"net/http"

	"github.com/106khattershorya-boop/Vyralix/apps/api/internal/handlers"
	"github.com/106khattershorya-boop/Vyralix/apps/api/internal/health"
	"github.com/106khattershorya-boop/Vyralix/apps/api/internal/storage"
	"github.com/go-chi/chi/v5"
	"github.com/jackc/pgx/v5/pgxpool"
)

func NewRouter(pool *pgxpool.Pool) http.Handler {
	return newRouter(pool, pool)
}

// Internal constructor allows health routes to be tested independently.
func newRouter(
	pinger health.Pinger,
	pool *pgxpool.Pool,
) http.Handler {
	r := chi.NewRouter()

	healthHandler := health.NewHandler(pinger)

	r.Get("/health/live", healthHandler.Live)
	r.Get("/health/ready", healthHandler.Ready)

	videoStorage := storage.NewLocalStorage("storage/videos")
	videoHandler := handlers.NewVideoHandler(pool, videoStorage)
	analysisHandler := handlers.NewAnalysisHandler(pool)

	r.Route("/api/v1", func(r chi.Router) {
		r.Post("/videos", videoHandler.Upload)
		r.Get("/videos", videoHandler.List)

		r.Get("/analyses/{id}", analysisHandler.Get)
		r.Get("/videos/{id}/analyses", analysisHandler.ListByVideo)
	})

	return r
}
