package postgres

import (
	"context"
	"fmt"

	"github.com/jackc/pgx/v5/pgxpool"
	"kridaiads.local/backend/internal/config"
)

// NewPool creates a PostgreSQL connection pool based on provided config.
func NewPool(ctx context.Context, cfg *config.Config) (*pgxpool.Pool, error) {
	poolConfig, err := pgxpool.ParseConfig(cfg.DatabaseURL)
	if err != nil {
		return nil, fmt.Errorf("failed to parse database URL: %w", err)
	}

	pool, err := pgxpool.NewWithConfig(ctx, poolConfig)
	if err != nil {
		return nil, fmt.Errorf("failed to create connection pool: %w", err)
	}

	if err := pool.Ping(ctx); err != nil {
		pool.Close()
		return nil, fmt.Errorf("failed to ping database: %w", err)
	}

	return pool, nil
}

// RunMigrations runs the database migrations using golang-migrate.
// This is optional - migrations can also be run via Makefile.
func RunMigrations(databaseURL, migrationsPath string) error {
	// Migrations should be run via `make migrate-up` for better control.
	// This function is a placeholder for programmatic migration support.
	return nil
}
