package main

import (
	"context"
	stdlog "log"
	"time"

	"go.uber.org/zap"
	apphttp "kridaiads.local/backend/internal/http"

	"kridaiads.local/backend/internal/config"
	"kridaiads.local/backend/internal/domain/ads"
	"kridaiads.local/backend/internal/domain/campaigns"
	"kridaiads.local/backend/internal/domain/creatives"
	"kridaiads.local/backend/internal/domain/metrics"
	"kridaiads.local/backend/internal/domain/placements"
	"kridaiads.local/backend/internal/domain/users"
	"kridaiads.local/backend/internal/http/handlers"
	"kridaiads.local/backend/internal/infra/logger"
	"kridaiads.local/backend/internal/infra/postgres"
)

func main() {
	// Load configuration
	cfg, err := config.Load()
	if err != nil {
		stdlog.Fatal(err)
	}

	log := logger.Get()
	ctx, cancel := context.WithTimeout(context.Background(), 20*time.Second)
	defer cancel()

	// Connect to PostgreSQL
	pool, err := postgres.NewPool(ctx, cfg)
	if err != nil {
		log.Fatal("failed to connect to PostgreSQL", zap.Error(err))
	}
	defer pool.Close()

	log.Info("connected to PostgreSQL database")

	// =========================================================================
	// Initialize Repositories
	// =========================================================================
	userRepo := users.NewRepository(pool)
	campaignRepo := campaigns.NewRepository(pool)
	creativeRepo := creatives.NewRepository(pool)
	placementRepo := placements.NewRepository(pool)
	metricsRepo := metrics.NewRepository(pool)

	// =========================================================================
	// Initialize Services
	// =========================================================================
	authService := users.NewAuthService(userRepo, cfg.JWTSecret)
	adService := ads.NewService(campaignRepo, creativeRepo)

	// =========================================================================
	// Initialize Handlers
	// =========================================================================
	authHandler := handlers.NewAuthHandler(authService)
	campaignHandler := handlers.NewCampaignHandler(campaignRepo, creativeRepo, metricsRepo)
	placementHandler := handlers.NewPlacementHandler(placementRepo)
	adsHandler := handlers.NewAdsHandler(adService, metricsRepo, placementRepo, creativeRepo)
	trackHandler := handlers.NewTrackHandler(metricsRepo)

	// =========================================================================
	// Setup Router and Start Server
	// =========================================================================
	router := apphttp.NewRouter(cfg, pool, authHandler, campaignHandler, placementHandler, adsHandler, trackHandler)

	log.Info("starting KridAI Ads backend",
		zap.String("port", cfg.Port),
		zap.Int("jwt_expiry_hours", users.JWTExpiryHours),
		zap.Int("bcrypt_cost", users.BcryptCost),
	)

	if err := router.Run(":" + cfg.Port); err != nil {
		log.Fatal("server exited", zap.Error(err))
	}
}
