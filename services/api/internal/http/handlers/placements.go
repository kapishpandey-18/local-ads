package handlers

import (
	"net/http"

	"github.com/gin-gonic/gin"
	"kridaiads.local/backend/internal/domain/creatives"
	"kridaiads.local/backend/internal/domain/placements"
	"kridaiads.local/backend/internal/http/middleware"
)

// PlacementHandler manages publisher placements.
type PlacementHandler struct {
	repo *placements.Repository
}

func NewPlacementHandler(repo *placements.Repository) *PlacementHandler {
	return &PlacementHandler{repo: repo}
}

// RegisterPublisherRoutes wires publisher endpoints.
func (h *PlacementHandler) RegisterPublisherRoutes(r *gin.RouterGroup) {
	r.POST("/placements", h.CreatePlacement)
	r.GET("/placements", h.ListPlacements)
	r.GET("/formats", h.ListFormats)
}

type createPlacementRequest struct {
	Name         string `json:"name" binding:"required"`
	PlacementKey string `json:"placementKey" binding:"required"`
	Format       string `json:"format" binding:"required"` // native-banner or native-billboard
	WebsiteURL   string `json:"websiteUrl"`
	Category     string `json:"category"`
	City         string `json:"city"`
}

func (h *PlacementHandler) CreatePlacement(c *gin.Context) {
	var req createPlacementRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	// Validate format is a valid native format
	if !creatives.IsValidFormat(req.Format) {
		c.JSON(http.StatusBadRequest, gin.H{
			"error":            "invalid format",
			"supported_formats": creatives.ValidFormats(),
		})
		return
	}

	p := &placements.Placement{
		PublisherID:  middleware.CurrentUserID(c),
		Name:         req.Name,
		PlacementKey: req.PlacementKey,
		Format:       req.Format,
		WebsiteURL:   req.WebsiteURL,
		Category:     req.Category,
		City:         req.City,
		Status:       "active",
	}

	if err := h.repo.Create(c.Request.Context(), p); err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "could not create placement: " + err.Error()})
		return
	}

	c.JSON(http.StatusCreated, p)
}

func (h *PlacementHandler) ListPlacements(c *gin.Context) {
	items, err := h.repo.ListByPublisher(c.Request.Context(), middleware.CurrentUserID(c))
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "could not fetch placements"})
		return
	}
	c.JSON(http.StatusOK, items)
}

// ListFormats returns the supported native ad formats.
func (h *PlacementHandler) ListFormats(c *gin.Context) {
	formats := make([]gin.H, 0)
	for _, f := range creatives.ValidFormats() {
		dims := creatives.FormatDimensions[f]
		formats = append(formats, gin.H{
			"format": f,
			"width":  dims.Width,
			"height": dims.Height,
		})
	}
	c.JSON(http.StatusOK, gin.H{"formats": formats})
}
