
-- name: CreateAnalysis :one
INSERT INTO analyses (video_id)
VALUES ($1)
RETURNING *;

-- name: GetAnalysis :one
SELECT *
FROM analyses
WHERE id = $1
LIMIT 1;

-- name: StartAnalysis :exec
UPDATE analyses
SET
    status = 'processing',
    started_at = NOW(),
    error_message = NULL
WHERE id = $1;

-- name: CompleteAnalysis :exec
UPDATE analyses
SET
    status = 'completed',
    transcript = $2,
    report = $3,
    completed_at = NOW()
WHERE id = $1;

-- name: FailAnalysis :exec
UPDATE analyses
SET
    status = 'failed',
    error_message = $2,
    completed_at = NOW()
WHERE id = $1;

-- name: ListAnalyses :many
SELECT *
FROM analyses
WHERE video_id = $1
ORDER BY created_at DESC;

-- name: FailInterruptedAnalyses :exec
UPDATE analyses
SET
    status = 'failed',
    error_message = 'Analysis interrupted by server restart.',
    completed_at = NOW()
WHERE status = 'processing';