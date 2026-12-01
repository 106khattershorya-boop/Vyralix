package repository

import (
	"context"

	db "github.com/106khattershorya-boop/Vyralix/apps/api/db/generated"
	"github.com/jackc/pgx/v5/pgtype"
)

type VideoRepository struct {
	queries *db.Queries
}

func NewVideoRepository(conn DBTX) *VideoRepository {
	return &VideoRepository{
		queries: db.New(conn),
	}
}

func (r *VideoRepository) Create(
	ctx context.Context,
	arg db.CreateVideoParams,
) (db.Video, error) {
	return r.queries.CreateVideo(ctx, arg)
}

func (r *VideoRepository) Get(
	ctx context.Context,
	id pgtype.UUID,
) (db.Video, error) {
	return r.queries.GetVideo(ctx, id)
}

func (r *VideoRepository) List(
	ctx context.Context,
) ([]db.Video, error) {
	return r.queries.ListVideos(ctx)
}
