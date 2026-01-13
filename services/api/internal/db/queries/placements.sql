-- name: CreatePlacement :one
INSERT INTO placements (
    publisher_id, placement_key, name, website_url, format, category, city, status
)
VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
RETURNING *;

-- name: GetPlacementByID :one
SELECT * FROM placements WHERE id = $1 LIMIT 1;

-- name: GetPlacementByKey :one
SELECT * FROM placements WHERE placement_key = $1 LIMIT 1;

-- name: GetActivePlacementByKey :one
SELECT * FROM placements 
WHERE placement_key = $1 AND status = 'active'
LIMIT 1;

-- name: ListPlacementsByPublisher :many
SELECT * FROM placements 
WHERE publisher_id = $1 
ORDER BY created_at DESC;

-- name: UpdatePlacementStatus :exec
UPDATE placements
SET status = $2
WHERE id = $1;

-- name: DeletePlacement :exec
DELETE FROM placements WHERE id = $1;

-- name: CountPlacementsByPublisher :one
SELECT COUNT(*) FROM placements WHERE publisher_id = $1;

-- name: CountActivePlacementsByFormat :one
SELECT COUNT(*) FROM placements 
WHERE format = $1 AND status = 'active';
