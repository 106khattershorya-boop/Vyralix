package server

import (
	"net/http"

	"github.com/106khattershorya-boop/Vyralix/apps/api/internal/health"
	"github.com/go-chi/chi/v5"
)

func NewRouter(db health.Pinger) http.Handler {
	r := chi.NewRouter()

	healthHandler := health.NewHandler(db)

	r.Get("/health/live", healthHandler.Live)
	r.Get("/health/ready", healthHandler.Ready)

	return r
}
