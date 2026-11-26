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
