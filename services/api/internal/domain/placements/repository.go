package placements

import (
	"context"
	"errors"
	"fmt"

	"github.com/google/uuid"
	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgxpool"
	"kridaiads.local/backend/internal/domain/creatives"
)

var ErrNotFound = errors.New("placement not found")

type Repository struct {
	pool *pgxpool.Pool
}

func NewRepository(pool *pgxpool.Pool) *Repository {
	return &Repository{pool: pool}
}

func (r *Repository) Create(ctx context.Context, p *Placement) error {
	// Validate format is a valid native format
	if !creatives.IsValidFormat(p.Format) {
		return fmt.Errorf("invalid format: %s, must be one of %v", p.Format, creatives.ValidFormats())
	}

	query := `
		INSERT INTO placements (
			publisher_id, placement_key, name, website_url, format, 
			category, city, status
		)
		VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
		RETURNING id, created_at
	`

	status := p.Status
	if status == "" {
		status = "active"
	}

	err := r.pool.QueryRow(ctx, query,
		p.PublisherID,
		p.PlacementKey,
		p.Name,
		p.WebsiteURL,
		p.Format,
		p.Category,
		p.City,
		status,
	).Scan(&p.ID, &p.CreatedAt)
	if err != nil {
		return fmt.Errorf("failed to create placement: %w", err)
	}
	p.Status = status
	return nil
}

func (r *Repository) ListByPublisher(ctx context.Context, publisherID uuid.UUID) ([]Placement, error) {
	query := `
		SELECT id, publisher_id, placement_key, name, website_url, 
		       format, category, city, status, created_at
		FROM placements
		WHERE publisher_id = $1
		ORDER BY created_at DESC
	`
	rows, err := r.pool.Query(ctx, query, publisherID)
	if err != nil {
		return nil, fmt.Errorf("failed to list placements: %w", err)
	}
	defer rows.Close()

	placements := make([]Placement, 0)
	for rows.Next() {
		var p Placement
		err := rows.Scan(
			&p.ID, &p.PublisherID, &p.PlacementKey, &p.Name, &p.WebsiteURL,
			&p.Format, &p.Category, &p.City, &p.Status, &p.CreatedAt,
		)
		if err != nil {
			return nil, fmt.Errorf("failed to scan placement: %w", err)
		}
		placements = append(placements, p)
	}
	return placements, rows.Err()
}

func (r *Repository) FindByKey(ctx context.Context, placementKey string) (*Placement, error) {
	query := `
		SELECT id, publisher_id, placement_key, name, website_url, 
		       format, category, city, status, created_at
		FROM placements
		WHERE placement_key = $1
		LIMIT 1
	`
	var p Placement
	err := r.pool.QueryRow(ctx, query, placementKey).Scan(
		&p.ID, &p.PublisherID, &p.PlacementKey, &p.Name, &p.WebsiteURL,
		&p.Format, &p.Category, &p.City, &p.Status, &p.CreatedAt,
	)
	if err != nil {
		if errors.Is(err, pgx.ErrNoRows) {
			return nil, ErrNotFound
		}
		return nil, fmt.Errorf("failed to find placement: %w", err)
	}
	return &p, nil
}

func (r *Repository) FindByID(ctx context.Context, id uuid.UUID) (*Placement, error) {
	query := `
		SELECT id, publisher_id, placement_key, name, website_url, 
		       format, category, city, status, created_at
		FROM placements
		WHERE id = $1
		LIMIT 1
	`
	var p Placement
	err := r.pool.QueryRow(ctx, query, id).Scan(
		&p.ID, &p.PublisherID, &p.PlacementKey, &p.Name, &p.WebsiteURL,
		&p.Format, &p.Category, &p.City, &p.Status, &p.CreatedAt,
	)
	if err != nil {
		if errors.Is(err, pgx.ErrNoRows) {
			return nil, ErrNotFound
		}
		return nil, fmt.Errorf("failed to find placement: %w", err)
	}
	return &p, nil
}

func (r *Repository) UpdateStatus(ctx context.Context, id uuid.UUID, status string) error {
	query := `UPDATE placements SET status = $2 WHERE id = $1`
	_, err := r.pool.Exec(ctx, query, id, status)
	if err != nil {
		return fmt.Errorf("failed to update placement status: %w", err)
	}
	return nil
}
