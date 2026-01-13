package handlers

import (
	"net/http"
	"time"

	"github.com/gin-gonic/gin"
	"github.com/google/uuid"
	"kridaiads.local/backend/internal/domain/campaigns"
	"kridaiads.local/backend/internal/domain/creatives"
	"kridaiads.local/backend/internal/domain/metrics"
	"kridaiads.local/backend/internal/http/middleware"
)

// CampaignHandler exposes advertiser endpoints.
type CampaignHandler struct {
	campaignRepo *campaigns.Repository
	creativeRepo *creatives.Repository
	metricsRepo  *metrics.Repository
}

func NewCampaignHandler(cRepo *campaigns.Repository, crRepo *creatives.Repository, mRepo *metrics.Repository) *CampaignHandler {
	return &CampaignHandler{
		campaignRepo: cRepo,
		creativeRepo: crRepo,
		metricsRepo:  mRepo,
	}
}

// RegisterAdvertiserRoutes registers advertiser routes.
func (h *CampaignHandler) RegisterAdvertiserRoutes(r *gin.RouterGroup) {
	r.POST("/campaigns", h.CreateCampaign)
	r.GET("/campaigns", h.ListCampaigns)
	r.POST("/creatives", h.CreateCreative)
	r.GET("/campaigns/:id/stats", h.CampaignStats)
	r.GET("/campaigns/:id/creatives", h.ListCreatives)
}

type createCampaignRequest struct {
	Name        string              `json:"name" binding:"required"`
	Target      campaigns.Targeting `json:"target"`
	BudgetTotal float64             `json:"budgetTotal" binding:"required"`
	BudgetDaily float64             `json:"budgetDaily" binding:"required"`
	CPC         float64             `json:"cpc"`
	StartDate   time.Time           `json:"startDate" binding:"required"`
	EndDate     time.Time           `json:"endDate" binding:"required"`
}

func (h *CampaignHandler) CreateCampaign(c *gin.Context) {
	var req createCampaignRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	if req.EndDate.Before(req.StartDate) {
		c.JSON(http.StatusBadRequest, gin.H{"error": "endDate must be after startDate"})
		return
	}

	campaign := &campaigns.Campaign{
		AdvertiserID: middleware.CurrentUserID(c),
		Name:         req.Name,
		Status:       "active",
		Target:       req.Target,
		BudgetTotal:  req.BudgetTotal,
		BudgetDaily:  req.BudgetDaily,
		Spent:        0,
		CPC:          req.CPC,
		StartDate:    req.StartDate,
		EndDate:      req.EndDate,
		CreatedAt:    time.Now(),
	}

	if err := h.campaignRepo.Create(c.Request.Context(), campaign); err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "could not create campaign"})
		return
	}

	c.JSON(http.StatusCreated, campaign)
}

func (h *CampaignHandler) ListCampaigns(c *gin.Context) {
	campaignsList, err := h.campaignRepo.ListByAdvertiser(c.Request.Context(), middleware.CurrentUserID(c))
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "could not fetch campaigns"})
		return
	}
	c.JSON(http.StatusOK, campaignsList)
}

// CreateNativeCreativeRequest is the request body for creating a native ad creative.
type CreateNativeCreativeRequest struct {
	CampaignID string                  `json:"campaignId" binding:"required"`
	Format     string                  `json:"format" binding:"required"`
	Assets     creatives.NativeAssets  `json:"assets" binding:"required"`
}

func (h *CampaignHandler) CreateCreative(c *gin.Context) {
	var req CreateNativeCreativeRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	// Validate campaign ID
	campaignID, err := uuid.Parse(req.CampaignID)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "invalid campaignId"})
		return
	}

	// Validate format
	if !creatives.IsValidFormat(req.Format) {
		c.JSON(http.StatusBadRequest, gin.H{
			"error":            "invalid format",
			"supported_formats": creatives.ValidFormats(),
		})
		return
	}

	// Validate native assets
	if err := req.Assets.Validate(); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	// Verify campaign ownership
	campaign, err := h.campaignRepo.FindByID(c.Request.Context(), campaignID)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "campaign not found"})
		return
	}
	if campaign.AdvertiserID != middleware.CurrentUserID(c) {
		c.JSON(http.StatusForbidden, gin.H{"error": "not authorized to add creatives to this campaign"})
		return
	}

	creative := &creatives.Creative{
		CampaignID:   campaignID,
		Format:       req.Format,
		NativeAssets: req.Assets,
		Status:       "active",
	}

	if err := h.creativeRepo.Create(c.Request.Context(), creative); err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "could not create creative: " + err.Error()})
		return
	}

	c.JSON(http.StatusCreated, creative)
}

func (h *CampaignHandler) CampaignStats(c *gin.Context) {
	campaignID, err := uuid.Parse(c.Param("id"))
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "invalid id"})
		return
	}

	imps, err := h.metricsRepo.CountImpressionsByCampaign(c.Request.Context(), campaignID)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "failed to fetch impressions"})
		return
	}

	clicks, err := h.metricsRepo.CountClicksByCampaign(c.Request.Context(), campaignID)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "failed to fetch clicks"})
		return
	}

	ctr := 0.0
	if imps > 0 {
		ctr = float64(clicks) / float64(imps)
	}

	c.JSON(http.StatusOK, gin.H{
		"impressions": imps,
		"clicks":      clicks,
		"ctr":         ctr,
	})
}

func (h *CampaignHandler) ListCreatives(c *gin.Context) {
	campaignID, err := uuid.Parse(c.Param("id"))
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "invalid id"})
		return
	}

	// Verify campaign ownership
	campaign, err := h.campaignRepo.FindByID(c.Request.Context(), campaignID)
	if err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "campaign not found"})
		return
	}
	if campaign.AdvertiserID != middleware.CurrentUserID(c) {
		c.JSON(http.StatusForbidden, gin.H{"error": "not authorized"})
		return
	}

	creativesList, err := h.creativeRepo.ListByCampaign(c.Request.Context(), campaignID)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "could not fetch creatives"})
		return
	}

	c.JSON(http.StatusOK, creativesList)
}
