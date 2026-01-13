-- name: CreateCampaign :one
INSERT INTO campaigns (
    advertiser_id, name, status, budget_total, budget_daily, 
    spent_total, cpc, start_at, end_at, targeting
)
VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
RETURNING *;

-- name: GetCampaignByID :one
SELECT * FROM campaigns WHERE id = $1 LIMIT 1;

-- name: ListCampaignsByAdvertiser :many
SELECT * FROM campaigns 
WHERE advertiser_id = $1 
ORDER BY created_at DESC;

-- name: ListActiveCampaigns :many
SELECT * FROM campaigns
WHERE status = 'active'
  AND start_at <= NOW()
  AND end_at >= NOW()
  AND spent_total < budget_total
ORDER BY created_at DESC;

-- name: ListActiveCampaignsWithTargeting :many
SELECT * FROM campaigns
WHERE status = 'active'
  AND start_at <= NOW()
  AND end_at >= NOW()
  AND spent_total < budget_total
  AND (
    $1::text IS NULL OR $1 = '' OR 
    targeting->'cities' @> to_jsonb($1::text)
  )
  AND (
    $2::text IS NULL OR $2 = '' OR 
    targeting->'categories' @> to_jsonb($2::text)
  )
ORDER BY created_at DESC;

-- name: UpdateCampaignSpent :one
UPDATE campaigns
SET spent_total = spent_total + $2
WHERE id = $1 AND spent_total + $2 <= budget_total
RETURNING *;

-- name: UpdateCampaignStatus :exec
UPDATE campaigns
SET status = $2
WHERE id = $1;

-- name: DeleteCampaign :exec
DELETE FROM campaigns WHERE id = $1;

-- name: GetCampaignCPC :one
SELECT cpc FROM campaigns WHERE id = $1;
