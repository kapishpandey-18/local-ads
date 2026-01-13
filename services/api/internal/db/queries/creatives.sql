-- name: CreateCreative :one
INSERT INTO creatives (campaign_id, format, native_assets, status)
VALUES ($1, $2, $3, $4)
RETURNING *;

-- name: GetCreativeByID :one
SELECT * FROM creatives WHERE id = $1 LIMIT 1;

-- name: ListCreativesByCampaign :many
SELECT * FROM creatives 
WHERE campaign_id = $1 
ORDER BY created_at DESC;

-- name: FindActiveNativeCreatives :many
SELECT c.* FROM creatives c
INNER JOIN campaigns camp ON c.campaign_id = camp.id
WHERE c.campaign_id = ANY($1::uuid[])
  AND c.status = 'active'
  AND c.format = $2
  AND camp.status = 'active'
  AND camp.start_at <= NOW()
  AND camp.end_at >= NOW()
  AND camp.spent_total < camp.budget_total;

-- name: UpdateCreativeStatus :exec
UPDATE creatives
SET status = $2
WHERE id = $1;

-- name: DeleteCreative :exec
DELETE FROM creatives WHERE id = $1;

-- name: CountCreativesByCampaign :one
SELECT COUNT(*) FROM creatives WHERE campaign_id = $1;

-- name: CountActiveCreativesByFormat :one
SELECT COUNT(*) FROM creatives 
WHERE format = $1 AND status = 'active';
