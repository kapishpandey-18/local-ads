package http

import (
	"github.com/gin-gonic/gin"
	"github.com/jackc/pgx/v5/pgxpool"
	"kridaiads.local/backend/internal/config"
	"kridaiads.local/backend/internal/http/handlers"
	"kridaiads.local/backend/internal/http/middleware"
)

// NewRouter wires all HTTP routes and middleware.
// Route protection follows RBAC rules from PRD:
//   - /api/auth/*          - Public (no auth required)
//   - /api/public/*        - Public (no auth required)
//   - /api/advertiser/*    - Requires advertiser OR admin role
//   - /api/publisher/*     - Requires publisher OR admin role
//   - /api/admin/*         - Requires admin role only
func NewRouter(
	cfg *config.Config,
	pool *pgxpool.Pool,
	authHandler *handlers.AuthHandler,
	campaignHandler *handlers.CampaignHandler,
	placementHandler *handlers.PlacementHandler,
	adsHandler *handlers.AdsHandler,
	trackHandler *handlers.TrackHandler,
) *gin.Engine {
	r := gin.New()
	r.Use(gin.Recovery(), gin.Logger(), middleware.CORSMiddleware())

	// Health check endpoint with DB ping
	r.GET("/health", func(c *gin.Context) {
		if err := pool.Ping(c.Request.Context()); err != nil {
			c.JSON(503, gin.H{"status": "unhealthy", "db": "disconnected"})
			return
		}
		c.JSON(200, gin.H{"status": "ok", "db": "connected"})
	})

	api := r.Group("/api")

	// =========================================================================
	// Public Auth Routes (no authentication required)
	// =========================================================================
	// POST /api/auth/signup - Create new user account
	// POST /api/auth/login  - Authenticate and receive JWT token
	authHandler.RegisterRoutes(api.Group("/auth"))

	// =========================================================================
	// Protected Advertiser Routes
	// Requires: advertiser role OR admin role
	// =========================================================================
	// POST /api/advertiser/campaigns     - Create campaign
	// GET  /api/advertiser/campaigns     - List campaigns
	// GET  /api/advertiser/campaigns/:id/stats - Campaign statistics
	// POST /api/advertiser/creatives     - Create creative
	// GET  /api/advertiser/campaigns/:id/creatives - List creatives
	advertiser := api.Group("/advertiser")
	advertiser.Use(middleware.AuthMiddleware(cfg.JWTSecret, "advertiser"))
	campaignHandler.RegisterAdvertiserRoutes(advertiser)

	// =========================================================================
	// Protected Publisher Routes
	// Requires: publisher role OR admin role
	// =========================================================================
	// POST /api/publisher/placements - Create placement
	// GET  /api/publisher/placements - List placements
	// GET  /api/publisher/formats    - List supported formats
	publisher := api.Group("/publisher")
	publisher.Use(middleware.AuthMiddleware(cfg.JWTSecret, "publisher"))
	placementHandler.RegisterPublisherRoutes(publisher)

	// =========================================================================
	// Protected Admin Routes
	// Requires: admin role ONLY
	// =========================================================================
	// GET /api/admin/summary - Platform-wide statistics
	admin := api.Group("/admin")
	admin.Use(middleware.AuthMiddleware(cfg.JWTSecret, "admin"))
	admin.GET("/summary", func(c *gin.Context) {
		// TODO: Implement admin dashboard statistics
		c.JSON(200, gin.H{"message": "admin dashboard coming soon"})
	})

	// =========================================================================
	// Public Ad Serving Routes (no authentication required)
	// =========================================================================
	// GET  /api/public/ads     - Fetch ad for placement (SDK)
	// GET  /api/public/redirect - Click tracking and redirect
	// POST /api/public/track/impression - Track impression (SDK)
	public := api.Group("/public")
	adsHandler.RegisterRoutes(public)
	trackHandler.RegisterRoutes(public)

	return r
}
