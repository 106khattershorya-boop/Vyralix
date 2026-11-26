
-- name: CreateVideo :one
INSERT INTO videos (
    original_filename,
    storage_path,
    mime_type,
    size_bytes
)
VALUES ($1, $2, $3, $4)
RETURNING *;

-- name: GetVideo :one
SELECT *
FROM videos
WHERE id = $1
LIMIT 1;

-- name: ListVideos :many
SELECT *
FROM videos
ORDER BY created_at DESC;

-- name: DeleteVideo :exec
DELETE FROM videos
WHERE id = $1;
