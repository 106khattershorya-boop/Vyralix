package repository

import (
	"context"

	db "github.com/106khattershorya-boop/Vyralix/apps/api/db/generated"
	"github.com/jackc/pgx/v5/pgtype"
)

type AnalysisRepository struct {
	queries *db.Queries
}

func NewAnalysisRepository(conn DBTX) *AnalysisRepository {
	return &AnalysisRepository{
		queries: db.New(conn),
	}
}

func (r *AnalysisRepository) Create(
	ctx context.Context,
	videoID pgtype.UUID,
) (db.Analysis, error) {
	return r.queries.CreateAnalysis(ctx, videoID)
}

func (r *AnalysisRepository) Get(
	ctx context.Context,
	id pgtype.UUID,
) (db.Analysis, error) {
	return r.queries.GetAnalysis(ctx, id)
}

func (r *AnalysisRepository) UpdateStatus(
	ctx context.Context,
	id pgtype.UUID,
	status string,
) error {
	return r.queries.UpdateAnalysisStatus(
		ctx,
		db.UpdateAnalysisStatusParams{
			ID:     id,
			Status: status,
		},
	)
}

func (r *AnalysisRepository) Complete(
	ctx context.Context,
	id pgtype.UUID,
	transcript string,
	report []byte,
) error {
	return r.queries.CompleteAnalysis(
		ctx,
		db.CompleteAnalysisParams{
			ID:         id,
			Transcript: pgtype.Text{String: transcript, Valid: true},
			Report:     report,
		},
	)
}

func (r *AnalysisRepository) Fail(
	ctx context.Context,
	id pgtype.UUID,
	message string,
) error {
	return r.queries.FailAnalysis(
		ctx,
		db.FailAnalysisParams{
			ID:           id,
			ErrorMessage: pgtype.Text{String: message, Valid: true},
		},
	)
}
