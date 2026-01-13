package handlers

import (
	"errors"
	"net/http"
	"time"

	"github.com/gin-gonic/gin"
	"github.com/google/uuid"
	"kridaiads.local/backend/internal/domain/ads"
	"kridaiads.local/backend/internal/domain/creatives"
	"kridaiads.local/backend/internal/domain/metrics"
	"kridaiads.local/backend/internal/domain/placements"
)

// AdsHandler serves native ad selection endpoints.
type AdsHandler struct {
	adService     *ads.Service
	metricsRepo   *metrics.Repository
	placementRepo *placements.Repository
	creativeRepo  *creatives.Repository
}

func NewAdsHandler(adService *ads.Service, metricsRepo *metrics.Repository, placementRepo *placements.Repository, creativeRepo *creatives.Repository) *AdsHandler {
	return &AdsHandler{
		adService:     adService,
		metricsRepo:   metricsRepo,
		placementRepo: placementRepo,
		creativeRepo:  creativeRepo,
	}
}

func (h *AdsHandler) RegisterRoutes(r *gin.RouterGroup) {
	r.GET("/ads", h.GetAd)
	r.GET("/redirect", h.Redirect)
}

// NativeAdTrackResponse contains tracking URLs for the SDK.
type NativeAdTrackResponse struct {
	Impression string `json:"impression"`
	Click      string `json:"click"`
}

// NativeAdAPIResponse is the public API response for native ads.
type NativeAdAPIResponse struct {
	AdID       string                   `json:"adId"`
	CreativeID string                   `json:"creativeId"`
	Format     string                   `json:"format"`
	Assets     creatives.NativeAssets   `json:"assets"`
	Track      NativeAdTrackResponse    `json:"track"`
}

// GetAd serves a native ad for a given placement and format.
// GET /api/public/ads?placementKey=xxx&format=native-banner|native-billboard
func (h *AdsHandler) GetAd(c *gin.Context) {
	placementKey := c.Query("placementKey")
	format := c.Query("format")

	// Validate required params
	if placementKey == "" {
		c.JSON(http.StatusBadRequest, gin.H{"error": "placementKey is required"})
		return
	}
	if format == "" {
		c.JSON(http.StatusBadRequest, gin.H{"error": "format is required"})
		return
	}

	// Validate format is a supported native format
	if !creatives.IsValidFormat(format) {
		c.JSON(http.StatusBadRequest, gin.H{
			"error":            "invalid format",
			"supported_formats": creatives.ValidFormats(),
		})
		return
	}

	// Find and validate placement
	placement, err := h.placementRepo.FindByKey(c.Request.Context(), placementKey)
	if err != nil {
		if errors.Is(err, placements.ErrNotFound) {
			c.JSON(http.StatusNotFound, gin.H{"error": "placement not found"})
			return
		}
		c.JSON(http.StatusInternalServerError, gin.H{"error": "failed to fetch placement"})
		return
	}

	// Validate placement is active
	if !placement.IsActive() {
		c.JSON(http.StatusNotFound, gin.H{"error": "placement is not active"})
		return
	}

	// Validate placement format matches requested format (no auto-resizing)
	if !placement.SupportsFormat(format) {
		c.JSON(http.StatusBadRequest, gin.H{
			"error":            "format mismatch",
			"placement_format": placement.Format,
			"requested_format": format,
		})
		return
	}

	// Build targeting filters
	filters := map[string]string{
		"city":     c.Query("city"),
		"category": c.Query("category"),
	}

	// Find native ad
	res, err := h.adService.FindNativeAd(c.Request.Context(), format, filters)
	if err != nil {
		if errors.Is(err, ads.ErrNoActiveCampaigns) || errors.Is(err, ads.ErrNoMatchingAds) {
			c.JSON(http.StatusNotFound, gin.H{"error": "no eligible native ads available"})
			return
		}
		c.JSON(http.StatusInternalServerError, gin.H{"error": "ad selection failed"})
		return
	}

	// Generate dedupe key for impression
	now := time.Now()
	dedupeKey := metrics.GenerateDedupeKey(res.CampaignID.String(), res.Creative.ID, placementKey, now)

	// Create impression record
	imp := &metrics.Impression{
		AdID:         res.CampaignID.String(),
		CampaignID:   &res.CampaignID,
		CreativeID:   &res.Creative.ID,
		PlacementKey: placementKey,
		PlacementID:  &placement.ID,
		DedupeKey:    dedupeKey,
		CreatedAt:    now,
	}
	if placement.PublisherID != uuid.Nil {
		imp.PublisherID = &placement.PublisherID
	}

	// Fire and forget impression insert (deduplication handled by DB)
	_, _ = h.metricsRepo.InsertImpression(c.Request.Context(), imp)

	// Build tracking URLs
	trackURLs := NativeAdTrackResponse{
		Impression: "/api/public/track/impression",
		Click:      "/api/public/redirect?adId=" + res.CampaignID.String() + "&creativeId=" + res.Creative.ID.String() + "&placementKey=" + placementKey,
	}

	// Return native ad response
	c.JSON(http.StatusOK, NativeAdAPIResponse{
		AdID:       res.CampaignID.String(),
		CreativeID: res.Creative.ID.String(),
		Format:     res.Creative.Format,
		Assets:     res.Creative.NativeAssets,
		Track:      trackURLs,
	})
}

// Redirect handles click tracking and redirects to advertiser URL.
// GET /api/public/redirect?adId=xxx&creativeId=xxx&placementKey=xxx
func (h *AdsHandler) Redirect(c *gin.Context) {
	creativeIDStr := c.Query("creativeId")
	adIDStr := c.Query("adId")
	placementKey := c.Query("placementKey")

	if creativeIDStr == "" || adIDStr == "" {
		c.JSON(http.StatusBadRequest, gin.H{"error": "creativeId and adId are required"})
		return
	}

	creativeID, err := uuid.Parse(creativeIDStr)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "invalid creativeId"})
		return
	}

	campaignID, err := uuid.Parse(adIDStr)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "invalid adId"})
		return
	}

	// Fetch creative to get click URL from native assets
	creative, err := h.creativeRepo.FindByID(c.Request.Context(), creativeID)
	if err != nil {
		if errors.Is(err, creatives.ErrNotFound) {
			c.JSON(http.StatusNotFound, gin.H{"error": "creative not found"})
			return
		}
		c.JSON(http.StatusInternalServerError, gin.H{"error": "failed to fetch creative"})
		return
	}

	// Create click record
	click := &metrics.Click{
		AdID:         adIDStr,
		CampaignID:   &campaignID,
		CreativeID:   &creativeID,
		PlacementKey: placementKey,
		CreatedAt:    time.Now(),
	}

	// Get placement for publisher ID
	if placementKey != "" {
		if placement, err := h.placementRepo.FindByKey(c.Request.Context(), placementKey); err == nil {
			click.PlacementID = &placement.ID
			click.PublisherID = &placement.PublisherID
		}
	}

	// Insert click and update campaign spend atomically
	// Get CPC from campaign
	cpc, _ := h.metricsRepo.GetCampaignCPC(c.Request.Context(), campaignID)
	_, _ = h.metricsRepo.InsertClickAndUpdateSpent(c.Request.Context(), click, campaignID, cpc)

	// Redirect to advertiser's click URL from native assets
	c.Redirect(http.StatusFound, creative.NativeAssets.ClickURL)
}
