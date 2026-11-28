package server

import (
	"context"
	"net/http"
	"net/http/httptest"
	"testing"

	"github.com/106khattershorya-boop/Vyralix/apps/api/internal/health"
)

type mockDB struct{}

func (m mockDB) Ping(ctx context.Context) error {
	return nil
}

func TestHealthRoutes(t *testing.T) {
	router := newRouter(mockDB{}, nil)

	tests := []struct {
		name   string
		path   string
		status int
	}{
		{
			name:   "live endpoint",
			path:   "/health/live",
			status: http.StatusOK,
		},
		{
			name:   "ready endpoint",
			path:   "/health/ready",
			status: http.StatusOK,
		},
	}

	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			req := httptest.NewRequest(http.MethodGet, tt.path, nil)
			rec := httptest.NewRecorder()

			router.ServeHTTP(rec, req)

			if rec.Code != tt.status {
				t.Fatalf("expected status %d, got %d", tt.status, rec.Code)
			}
		})
	}
}

var _ health.Pinger = mockDB{}
