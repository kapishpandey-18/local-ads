package handlers

import (
	"net/http"
	"time"

	"github.com/gin-gonic/gin"
	"github.com/google/uuid"
	"kridaiads.local/backend/internal/domain/metrics"
)

// TrackHandler exposes tracking endpoints for the SDK.
type TrackHandler struct {
	metrics *metrics.Repository
}

func NewTrackHandler(repo *metrics.Repository) *TrackHandler {
	return &TrackHandler{metrics: repo}
}

func (h *TrackHandler) RegisterRoutes(r *gin.RouterGroup) {
	r.POST("/track/impression", h.TrackImpression)
}

type impressionRequest struct {
	AdID         string `json:"adId" binding:"required"`
	CreativeID   string `json:"creativeId" binding:"required"`
	PlacementKey string `json:"placementKey" binding:"required"`
	SiteID       string `json:"siteId"`
	PublisherID  string `json:"publisherId"`
}

// TrackImpression handles manual impression tracking from SDK.
// This is used when the SDK fires a POST request on ad render.
func (h *TrackHandler) TrackImpression(c *gin.Context) {
	var req impressionRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	campaignID, err := uuid.Parse(req.AdID)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "invalid adId"})
		return
	}

	creativeID, err := uuid.Parse(req.CreativeID)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "invalid creativeId"})
		return
	}

	now := time.Now()
	dedupeKey := metrics.GenerateDedupeKey(req.AdID, creativeID, req.PlacementKey, now)

	imp := &metrics.Impression{
		AdID:         req.AdID,
		CampaignID:   &campaignID,
		CreativeID:   &creativeID,
		PlacementKey: req.PlacementKey,
		SiteID:       req.SiteID,
		DedupeKey:    dedupeKey,
		CreatedAt:    now,
	}

	if req.PublisherID != "" {
		if pubID, err := uuid.Parse(req.PublisherID); err == nil {
			imp.PublisherID = &pubID
		}
	}

	inserted, err := h.metrics.InsertImpression(c.Request.Context(), imp)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "unable to track impression"})
		return
	}

	if !inserted {
		// Duplicate impression - still return OK but indicate it was deduplicated
		c.JSON(http.StatusOK, gin.H{"status": "deduplicated"})
		return
	}

	c.JSON(http.StatusAccepted, gin.H{"status": "ok"})
}
