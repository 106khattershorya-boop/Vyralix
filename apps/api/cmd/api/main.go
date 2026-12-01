package main

import (
	"context"
	"errors"
	"fmt"
	"log/slog"
	"net/http"
	"os"
	"os/signal"
	"syscall"
	"time"

	"github.com/106khattershorya-boop/Vyralix/apps/api/internal/config"
	"github.com/106khattershorya-boop/Vyralix/apps/api/internal/database"
	"github.com/106khattershorya-boop/Vyralix/apps/api/internal/repository"
	apisrv "github.com/106khattershorya-boop/Vyralix/apps/api/internal/server"
)

func main() {
	if err := run(); err != nil {
		slog.Error("application failed", "error", err)
		os.Exit(1)
	}
}

func run() error {
	logger := slog.New(slog.NewJSONHandler(os.Stdout, nil))
	slog.SetDefault(logger)

	// Load application configuration.
	cfg, err := config.Load()
	if err != nil {
		return fmt.Errorf("load configuration: %w", err)
	}

	// Establish and verify the PostgreSQL connection.
	startupCtx, cancelStartup := context.WithTimeout(
		context.Background(),
		10*time.Second,
	)

	pool, err := database.NewPool(startupCtx, cfg.DatabaseURL)
	cancelStartup()

	if err != nil {
		return fmt.Errorf("initialize database: %w", err)
	}
	defer pool.Close()

	logger.Info("database connection established")

	// Recover analyses interrupted by a previous API shutdown or crash.
	recoveryCtx, cancelRecovery := context.WithTimeout(
		context.Background(),
		10*time.Second,
	)

	analysisRepo := repository.NewAnalysisRepository(pool)

	if err := analysisRepo.FailInterrupted(recoveryCtx); err != nil {
		cancelRecovery()
		return fmt.Errorf("recover interrupted analyses: %w", err)
	}

	cancelRecovery()

	logger.Info("interrupted analyses recovered")

	// Initialize the HTTP server.
	httpServer := &http.Server{
		Addr:              ":" + cfg.Port,
		Handler:           apisrv.NewRouter(pool),
		ReadHeaderTimeout: 5 * time.Second,
	}

	// Listen for Ctrl+C or an operating-system termination signal.
	ctx, stop := signal.NotifyContext(
		context.Background(),
		os.Interrupt,
		syscall.SIGTERM,
	)
	defer stop()

	serverErrors := make(chan error, 1)

	go func() {
		logger.Info("starting Vyralix API", "address", httpServer.Addr)

		err := httpServer.ListenAndServe()
		if err != nil && !errors.Is(err, http.ErrServerClosed) {
			serverErrors <- err
			return
		}

		serverErrors <- nil
	}()

	select {
	case err := <-serverErrors:
		if err != nil {
			return fmt.Errorf("HTTP server: %w", err)
		}

	case <-ctx.Done():
		logger.Info("shutdown signal received")

		shutdownCtx, cancel := context.WithTimeout(
			context.Background(),
			10*time.Second,
		)
		defer cancel()

		if err := httpServer.Shutdown(shutdownCtx); err != nil {
			_ = httpServer.Close()
			return fmt.Errorf("graceful shutdown: %w", err)
		}

		logger.Info("Vyralix API stopped gracefully")
	}

	return nil
}
