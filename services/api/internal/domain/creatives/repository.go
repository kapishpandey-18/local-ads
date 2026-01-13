package creatives

import (
	"context"
	"encoding/json"
	"errors"
	"fmt"

	"github.com/google/uuid"
	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgxpool"
)

var ErrNotFound = errors.New("creative not found")

// Repository manages native creative records.
type Repository struct {
	pool *pgxpool.Pool
}

func NewRepository(pool *pgxpool.Pool) *Repository {
	return &Repository{pool: pool}
}

func (r *Repository) Create(ctx context.Context, c *Creative) error {
	// Validate format
	if !IsValidFormat(c.Format) {
		return fmt.Errorf("invalid format: %s, must be one of %v", c.Format, ValidFormats())
	}

	// Validate native assets
	if err := c.NativeAssets.Validate(); err != nil {
		return fmt.Errorf("invalid native_assets: %w", err)
	}

	query := `
		INSERT INTO creatives (campaign_id, format, native_assets, status)
		VALUES ($1, $2, $3, $4)
		RETURNING id, created_at
	`

	status := c.Status
	if status == "" {
		status = "active"
	}

	assetsJSON := c.NativeAssets.ToJSON()

	err := r.pool.QueryRow(ctx, query,
		c.CampaignID,
		c.Format,
		assetsJSON,
		status,
	).Scan(&c.ID, &c.CreatedAt)
	if err != nil {
		return fmt.Errorf("failed to create creative: %w", err)
	}
	c.Status = status
	return nil
}

func (r *Repository) FindByID(ctx context.Context, id uuid.UUID) (*Creative, error) {
	query := `
		SELECT id, campaign_id, format, native_assets, status, created_at
		FROM creatives
		WHERE id = $1
		LIMIT 1
	`
	var c Creative
	var assetsJSON json.RawMessage
	err := r.pool.QueryRow(ctx, query, id).Scan(
		&c.ID, &c.CampaignID, &c.Format, &assetsJSON, &c.Status, &c.CreatedAt,
	)
	if err != nil {
		if errors.Is(err, pgx.ErrNoRows) {
			return nil, ErrNotFound
		}
		return nil, fmt.Errorf("failed to find creative: %w", err)
	}
	
	assets, err := NativeAssetsFromJSON(assetsJSON)
	if err != nil {
		return nil, fmt.Errorf("failed to parse native_assets: %w", err)
	}
	c.NativeAssets = assets
	return &c, nil
}

func (r *Repository) ListByCampaign(ctx context.Context, campaignID uuid.UUID) ([]Creative, error) {
	query := `
		SELECT id, campaign_id, format, native_assets, status, created_at
		FROM creatives
		WHERE campaign_id = $1
		ORDER BY created_at DESC
	`
	rows, err := r.pool.Query(ctx, query, campaignID)
	if err != nil {
		return nil, fmt.Errorf("failed to list creatives: %w", err)
	}
	defer rows.Close()

	creatives := make([]Creative, 0)
	for rows.Next() {
		var c Creative
		var assetsJSON json.RawMessage
		err := rows.Scan(
			&c.ID, &c.CampaignID, &c.Format, &assetsJSON, &c.Status, &c.CreatedAt,
		)
		if err != nil {
			return nil, fmt.Errorf("failed to scan creative: %w", err)
		}
		assets, err := NativeAssetsFromJSON(assetsJSON)
		if err != nil {
			return nil, fmt.Errorf("failed to parse native_assets: %w", err)
		}
		c.NativeAssets = assets
		creatives = append(creatives, c)
	}
	return creatives, rows.Err()
}

// FindActiveByFormat finds active native creatives for eligible campaigns matching the format.
func (r *Repository) FindActiveByFormat(ctx context.Context, campaignIDs []uuid.UUID, format string) ([]Creative, error) {
	if len(campaignIDs) == 0 {
		return []Creative{}, nil
	}

	if !IsValidFormat(format) {
		return nil, fmt.Errorf("invalid format: %s", format)
	}

	query := `
		SELECT c.id, c.campaign_id, c.format, c.native_assets, c.status, c.created_at
		FROM creatives c
		INNER JOIN campaigns camp ON c.campaign_id = camp.id
		WHERE c.campaign_id = ANY($1::uuid[])
		  AND c.status = 'active'
		  AND c.format = $2
		  AND camp.status = 'active'
		  AND camp.start_at <= NOW()
		  AND camp.end_at >= NOW()
		  AND camp.spent_total < camp.budget_total
	`

	rows, err := r.pool.Query(ctx, query, campaignIDs, format)
	if err != nil {
		return nil, fmt.Errorf("failed to find creatives: %w", err)
	}
	defer rows.Close()

	creatives := make([]Creative, 0)
	for rows.Next() {
		var c Creative
		var assetsJSON json.RawMessage
		err := rows.Scan(
			&c.ID, &c.CampaignID, &c.Format, &assetsJSON, &c.Status, &c.CreatedAt,
		)
		if err != nil {
			return nil, fmt.Errorf("failed to scan creative: %w", err)
		}
		assets, err := NativeAssetsFromJSON(assetsJSON)
		if err != nil {
			return nil, fmt.Errorf("failed to parse native_assets: %w", err)
		}
		c.NativeAssets = assets
		creatives = append(creatives, c)
	}
	return creatives, rows.Err()
}

func (r *Repository) UpdateStatus(ctx context.Context, id uuid.UUID, status string) error {
	query := `UPDATE creatives SET status = $2 WHERE id = $1`
	_, err := r.pool.Exec(ctx, query, id, status)
	if err != nil {
		return fmt.Errorf("failed to update creative status: %w", err)
	}
	return nil
}
