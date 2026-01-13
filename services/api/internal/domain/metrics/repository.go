package metrics

import (
	"context"
	"errors"
	"fmt"
	"time"

	"github.com/google/uuid"
	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgxpool"
)

// Repository handles CRUD for impressions and clicks.
type Repository struct {
	pool *pgxpool.Pool
}

func NewRepository(pool *pgxpool.Pool) *Repository {
	return &Repository{pool: pool}
}

// InsertImpression records a new impression event with deduplication.
// Returns true if the impression was inserted, false if it was a duplicate.
func (r *Repository) InsertImpression(ctx context.Context, imp *Impression) (bool, error) {
	query := `
		INSERT INTO impressions (
			ad_id, campaign_id, creative_id, publisher_id, placement_id, 
			placement_key, site_id, dedupe_key
		)
		VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
		ON CONFLICT (dedupe_key) DO NOTHING
		RETURNING id, created_at
	`

	err := r.pool.QueryRow(ctx, query,
		imp.AdID,
		imp.CampaignID,
		imp.CreativeID,
		imp.PublisherID,
		imp.PlacementID,
		imp.PlacementKey,
		imp.SiteID,
		imp.DedupeKey,
	).Scan(&imp.ID, &imp.CreatedAt)

	if err != nil {
		if errors.Is(err, pgx.ErrNoRows) {
			// Duplicate - ON CONFLICT DO NOTHING returns no rows
			return false, nil
		}
		return false, fmt.Errorf("failed to insert impression: %w", err)
	}
	return true, nil
}

// InsertClick records a new click event.
func (r *Repository) InsertClick(ctx context.Context, click *Click) error {
	query := `
		INSERT INTO clicks (
			ad_id, campaign_id, creative_id, publisher_id, placement_id, placement_key
		)
		VALUES ($1, $2, $3, $4, $5, $6)
		RETURNING id, created_at
	`
	err := r.pool.QueryRow(ctx, query,
		click.AdID,
		click.CampaignID,
		click.CreativeID,
		click.PublisherID,
		click.PlacementID,
		click.PlacementKey,
	).Scan(&click.ID, &click.CreatedAt)
	if err != nil {
		return fmt.Errorf("failed to insert click: %w", err)
	}
	return nil
}

// GetCampaignCPC retrieves the CPC value for a campaign.
func (r *Repository) GetCampaignCPC(ctx context.Context, campaignID uuid.UUID) (float64, error) {
	query := `SELECT cpc FROM campaigns WHERE id = $1`
	var cpc float64
	err := r.pool.QueryRow(ctx, query, campaignID).Scan(&cpc)
	if err != nil {
		if errors.Is(err, pgx.ErrNoRows) {
			return 0, nil
		}
		return 0, fmt.Errorf("failed to get CPC: %w", err)
	}
	return cpc, nil
}

// InsertClickAndUpdateSpent atomically inserts a click and increments campaign spend.
// Returns true if both operations succeeded, false if budget was exhausted.
func (r *Repository) InsertClickAndUpdateSpent(ctx context.Context, click *Click, campaignID uuid.UUID, cpc float64) (bool, error) {
	tx, err := r.pool.Begin(ctx)
	if err != nil {
		return false, fmt.Errorf("failed to begin transaction: %w", err)
	}
	defer tx.Rollback(ctx)

	// First, try to update the campaign spend atomically
	if cpc > 0 {
		updateQuery := `
			UPDATE campaigns
			SET spent_total = spent_total + $2
			WHERE id = $1 AND spent_total + $2 <= budget_total
		`
		result, err := tx.Exec(ctx, updateQuery, campaignID, cpc)
		if err != nil {
			return false, fmt.Errorf("failed to update spend: %w", err)
		}
		if result.RowsAffected() == 0 {
			// Budget exhausted
			return false, nil
		}
	}

	// Insert the click
	insertQuery := `
		INSERT INTO clicks (
			ad_id, campaign_id, creative_id, publisher_id, placement_id, placement_key
		)
		VALUES ($1, $2, $3, $4, $5, $6)
		RETURNING id, created_at
	`
	err = tx.QueryRow(ctx, insertQuery,
		click.AdID,
		click.CampaignID,
		click.CreativeID,
		click.PublisherID,
		click.PlacementID,
		click.PlacementKey,
	).Scan(&click.ID, &click.CreatedAt)
	if err != nil {
		return false, fmt.Errorf("failed to insert click: %w", err)
	}

	if err := tx.Commit(ctx); err != nil {
		return false, fmt.Errorf("failed to commit transaction: %w", err)
	}
	return true, nil
}

// CountImpressionsByCampaign counts total impressions for a campaign.
func (r *Repository) CountImpressionsByCampaign(ctx context.Context, campaignID uuid.UUID) (int64, error) {
	query := `SELECT COUNT(*) FROM impressions WHERE campaign_id = $1`
	var count int64
	err := r.pool.QueryRow(ctx, query, campaignID).Scan(&count)
	if err != nil {
		return 0, fmt.Errorf("failed to count impressions: %w", err)
	}
	return count, nil
}

// CountClicksByCampaign counts total clicks for a campaign.
func (r *Repository) CountClicksByCampaign(ctx context.Context, campaignID uuid.UUID) (int64, error) {
	query := `SELECT COUNT(*) FROM clicks WHERE campaign_id = $1`
	var count int64
	err := r.pool.QueryRow(ctx, query, campaignID).Scan(&count)
	if err != nil {
		return 0, fmt.Errorf("failed to count clicks: %w", err)
	}
	return count, nil
}

// CountImpressionsByCreative counts impressions for a specific creative.
func (r *Repository) CountImpressionsByCreative(ctx context.Context, creativeID uuid.UUID) (int64, error) {
	query := `SELECT COUNT(*) FROM impressions WHERE creative_id = $1`
	var count int64
	err := r.pool.QueryRow(ctx, query, creativeID).Scan(&count)
	if err != nil {
		return 0, fmt.Errorf("failed to count impressions: %w", err)
	}
	return count, nil
}

// CountClicksByCreative counts clicks for a specific creative.
func (r *Repository) CountClicksByCreative(ctx context.Context, creativeID uuid.UUID) (int64, error) {
	query := `SELECT COUNT(*) FROM clicks WHERE creative_id = $1`
	var count int64
	err := r.pool.QueryRow(ctx, query, creativeID).Scan(&count)
	if err != nil {
		return 0, fmt.Errorf("failed to count clicks: %w", err)
	}
	return count, nil
}

// CountImpressionsByPublisher counts impressions for a publisher.
func (r *Repository) CountImpressionsByPublisher(ctx context.Context, publisherID uuid.UUID) (int64, error) {
	query := `SELECT COUNT(*) FROM impressions WHERE publisher_id = $1`
	var count int64
	err := r.pool.QueryRow(ctx, query, publisherID).Scan(&count)
	if err != nil {
		return 0, fmt.Errorf("failed to count impressions: %w", err)
	}
	return count, nil
}

// CountClicksByPublisher counts clicks for a publisher.
func (r *Repository) CountClicksByPublisher(ctx context.Context, publisherID uuid.UUID) (int64, error) {
	query := `SELECT COUNT(*) FROM clicks WHERE publisher_id = $1`
	var count int64
	err := r.pool.QueryRow(ctx, query, publisherID).Scan(&count)
	if err != nil {
		return 0, fmt.Errorf("failed to count clicks: %w", err)
	}
	return count, nil
}

// GetImpressionsByTimeRange retrieves impressions within a time range.
func (r *Repository) GetImpressionsByTimeRange(ctx context.Context, campaignID uuid.UUID, start, end time.Time) ([]Impression, error) {
	query := `
		SELECT id, ad_id, campaign_id, creative_id, publisher_id, placement_id,
		       placement_key, site_id, dedupe_key, created_at
		FROM impressions
		WHERE campaign_id = $1 AND created_at >= $2 AND created_at <= $3
		ORDER BY created_at DESC
	`
	rows, err := r.pool.Query(ctx, query, campaignID, start, end)
	if err != nil {
		return nil, fmt.Errorf("failed to get impressions: %w", err)
	}
	defer rows.Close()

	impressions := make([]Impression, 0)
	for rows.Next() {
		var imp Impression
		err := rows.Scan(
			&imp.ID, &imp.AdID, &imp.CampaignID, &imp.CreativeID, &imp.PublisherID, &imp.PlacementID,
			&imp.PlacementKey, &imp.SiteID, &imp.DedupeKey, &imp.CreatedAt,
		)
		if err != nil {
			return nil, fmt.Errorf("failed to scan impression: %w", err)
		}
		impressions = append(impressions, imp)
	}
	return impressions, rows.Err()
}
