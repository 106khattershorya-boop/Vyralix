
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

	// Trend Radar handler
	trendHandler := handlers.NewTrendHandler(pool)

	r.Route("/api/v1", func(r chi.Router) {
		// Video analysis
		r.Post("/videos", videoHandler.Upload)
		r.Get("/videos", videoHandler.List)

		r.Get("/analyses/{id}", analysisHandler.Get)
		r.Get("/videos/{id}/analyses", analysisHandler.ListByVideo)

		// Trend Radar - India
		r.Get("/trends/youtube", trendHandler.YouTube)
		r.Get("/trends/instagram", trendHandler.Instagram)
	})

	return corsMiddleware(r)
}

// corsMiddleware allows the local Next.js frontend to access the API.
func corsMiddleware(next http.Handler) http.Handler {
	allowedOrigins := map[string]bool{
		"http://localhost:3000": true,
		"http://127.0.0.1:3000": true,
	}

	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		origin := r.Header.Get("Origin")

		if allowedOrigins[origin] {
			w.Header().Set("Access-Control-Allow-Origin", origin)
			w.Header().Set("Vary", "Origin")
			w.Header().Set(
				"Access-Control-Allow-Methods",
				"GET, POST, OPTIONS",
			)
			w.Header().Set(
				"Access-Control-Allow-Headers",
				"Content-Type, Authorization",
			)
			w.Header().Set("Access-Control-Max-Age", "600")
		}

		// Handle browser CORS preflight requests.
		if r.Method == http.MethodOptions {
			if allowedOrigins[origin] {
				w.WriteHeader(http.StatusNoContent)
				return
			}

			http.Error(w, "CORS origin not allowed", http.StatusForbidden)
			return
		}

		next.ServeHTTP(w, r)
	})
}
