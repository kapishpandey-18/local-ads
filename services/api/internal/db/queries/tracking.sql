-- name: InsertImpression :one
INSERT INTO impressions (
    ad_id, campaign_id, creative_id, publisher_id, placement_id, 
    placement_key, site_id, dedupe_key
)
VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
ON CONFLICT (dedupe_key) DO NOTHING
RETURNING *;

-- name: InsertClick :one
INSERT INTO clicks (
    ad_id, campaign_id, creative_id, publisher_id, placement_id, placement_key
)
VALUES ($1, $2, $3, $4, $5, $6)
RETURNING *;

-- name: CountImpressionsByCampaign :one
SELECT COUNT(*) FROM impressions WHERE campaign_id = $1;

-- name: CountClicksByCampaign :one
SELECT COUNT(*) FROM clicks WHERE campaign_id = $1;

-- name: CountImpressionsByCreative :one
SELECT COUNT(*) FROM impressions WHERE creative_id = $1;

-- name: CountClicksByCreative :one
SELECT COUNT(*) FROM clicks WHERE creative_id = $1;

-- name: CountImpressionsByPublisher :one
SELECT COUNT(*) FROM impressions WHERE publisher_id = $1;

-- name: CountClicksByPublisher :one
SELECT COUNT(*) FROM clicks WHERE publisher_id = $1;
