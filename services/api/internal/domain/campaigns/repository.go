package campaigns

import (
	"context"
	"encoding/json"
	"errors"
	"fmt"

	"github.com/google/uuid"
	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgxpool"
)

var ErrNotFound = errors.New("campaign not found")
var ErrBudgetExhausted = errors.New("budget exhausted")

// Repository handles CRUD for campaigns.
type Repository struct {
	pool *pgxpool.Pool
}

func NewRepository(pool *pgxpool.Pool) *Repository {
	return &Repository{pool: pool}
}

func (r *Repository) Create(ctx context.Context, campaign *Campaign) error {
	query := `
		INSERT INTO campaigns (
			advertiser_id, name, status, budget_total, budget_daily, 
			spent_total, cpc, start_at, end_at, targeting
		)
		VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
		RETURNING id, created_at
	`
	targeting := campaign.Target.ToJSON()
	err := r.pool.QueryRow(ctx, query,
		campaign.AdvertiserID,
		campaign.Name,
		campaign.Status,
		campaign.BudgetTotal,
		campaign.BudgetDaily,
		campaign.Spent,
		campaign.CPC,
		campaign.StartDate,
		campaign.EndDate,
		targeting,
	).Scan(&campaign.ID, &campaign.CreatedAt)
	if err != nil {
		return fmt.Errorf("failed to create campaign: %w", err)
	}
	return nil
}

func (r *Repository) ListByAdvertiser(ctx context.Context, advertiserID uuid.UUID) ([]Campaign, error) {
	query := `
		SELECT id, advertiser_id, name, status, budget_total, budget_daily, 
		       spent_total, cpc, start_at, end_at, targeting, created_at
		FROM campaigns
		WHERE advertiser_id = $1
		ORDER BY created_at DESC
	`
	rows, err := r.pool.Query(ctx, query, advertiserID)
	if err != nil {
		return nil, fmt.Errorf("failed to list campaigns: %w", err)
	}
	defer rows.Close()

	campaigns := make([]Campaign, 0)
	for rows.Next() {
		var c Campaign
		var targetingJSON json.RawMessage
		err := rows.Scan(
			&c.ID, &c.AdvertiserID, &c.Name, &c.Status, &c.BudgetTotal, &c.BudgetDaily,
			&c.Spent, &c.CPC, &c.StartDate, &c.EndDate, &targetingJSON, &c.CreatedAt,
		)
		if err != nil {
			return nil, fmt.Errorf("failed to scan campaign: %w", err)
		}
		c.Target = TargetingFromJSON(targetingJSON)
		campaigns = append(campaigns, c)
	}
	return campaigns, rows.Err()
}

func (r *Repository) FindByID(ctx context.Context, id uuid.UUID) (*Campaign, error) {
	query := `
		SELECT id, advertiser_id, name, status, budget_total, budget_daily, 
		       spent_total, cpc, start_at, end_at, targeting, created_at
		FROM campaigns
		WHERE id = $1
		LIMIT 1
	`
	var c Campaign
	var targetingJSON json.RawMessage
	err := r.pool.QueryRow(ctx, query, id).Scan(
		&c.ID, &c.AdvertiserID, &c.Name, &c.Status, &c.BudgetTotal, &c.BudgetDaily,
		&c.Spent, &c.CPC, &c.StartDate, &c.EndDate, &targetingJSON, &c.CreatedAt,
	)
	if err != nil {
		if errors.Is(err, pgx.ErrNoRows) {
			return nil, ErrNotFound
		}
		return nil, fmt.Errorf("failed to find campaign: %w", err)
	}
	c.Target = TargetingFromJSON(targetingJSON)
	return &c, nil
}

// UpdateSpent atomically increments the spent amount if within budget.
// Returns ErrBudgetExhausted if the update would exceed the budget.
func (r *Repository) UpdateSpent(ctx context.Context, id uuid.UUID, delta float64) error {
	query := `
		UPDATE campaigns
		SET spent_total = spent_total + $2
		WHERE id = $1 AND spent_total + $2 <= budget_total
	`
	result, err := r.pool.Exec(ctx, query, id, delta)
	if err != nil {
		return fmt.Errorf("failed to update spent: %w", err)
	}
	if result.RowsAffected() == 0 {
		return ErrBudgetExhausted
	}
	return nil
}

// GetCPC retrieves the CPC value for a campaign.
func (r *Repository) GetCPC(ctx context.Context, id uuid.UUID) (float64, error) {
	query := `SELECT cpc FROM campaigns WHERE id = $1`
	var cpc float64
	err := r.pool.QueryRow(ctx, query, id).Scan(&cpc)
	if err != nil {
		if errors.Is(err, pgx.ErrNoRows) {
			return 0, ErrNotFound
		}
		return 0, fmt.Errorf("failed to get CPC: %w", err)
	}
	return cpc, nil
}

// ListActive returns campaigns that are currently eligible for delivery.
func (r *Repository) ListActive(ctx context.Context, filters map[string]string) ([]Campaign, error) {
	city := filters["city"]
	category := filters["category"]

	query := `
		SELECT id, advertiser_id, name, status, budget_total, budget_daily, 
		       spent_total, cpc, start_at, end_at, targeting, created_at
		FROM campaigns
		WHERE status = 'active'
		  AND start_at <= NOW()
		  AND end_at >= NOW()
		  AND spent_total < budget_total
		  AND ($1::text IS NULL OR $1 = '' OR targeting->'cities' @> to_jsonb($1::text))
		  AND ($2::text IS NULL OR $2 = '' OR targeting->'categories' @> to_jsonb($2::text))
		ORDER BY created_at DESC
	`

	rows, err := r.pool.Query(ctx, query, city, category)
	if err != nil {
		return nil, fmt.Errorf("failed to list active campaigns: %w", err)
	}
	defer rows.Close()

	campaigns := make([]Campaign, 0)
	for rows.Next() {
		var c Campaign
		var targetingJSON json.RawMessage
		err := rows.Scan(
			&c.ID, &c.AdvertiserID, &c.Name, &c.Status, &c.BudgetTotal, &c.BudgetDaily,
			&c.Spent, &c.CPC, &c.StartDate, &c.EndDate, &targetingJSON, &c.CreatedAt,
		)
		if err != nil {
			return nil, fmt.Errorf("failed to scan campaign: %w", err)
		}
		c.Target = TargetingFromJSON(targetingJSON)
		campaigns = append(campaigns, c)
	}
	return campaigns, rows.Err()
}
