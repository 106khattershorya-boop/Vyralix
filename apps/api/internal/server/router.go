package server

import (
	"net/http"

	"github.com/106khattershorya-boop/Vyralix/apps/api/internal/health"
	"github.com/go-chi/chi/v5"
)

func NewRouter() http.Handler {
	r := chi.NewRouter()

	r.Get("/health/live", health.Live)
	r.Get("/health/ready", health.Ready)

	return r
}
