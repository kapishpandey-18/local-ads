package creatives

import (
	"encoding/json"
	"errors"
	"time"

	"github.com/google/uuid"
)

// Supported native ad formats
const (
	FormatNativeBanner    = "native-banner"    // 320x50
	FormatNativeBillboard = "native-billboard" // 300x250
)

// FormatDimensions maps format to container dimensions
var FormatDimensions = map[string]struct{ Width, Height int }{
	FormatNativeBanner:    {320, 50},
	FormatNativeBillboard: {300, 250},
}

// ValidFormats returns all supported native ad formats
func ValidFormats() []string {
	return []string{FormatNativeBanner, FormatNativeBillboard}
}

// IsValidFormat checks if a format string is supported
func IsValidFormat(format string) bool {
	_, ok := FormatDimensions[format]
	return ok
}

// Creative represents a native ad creative with structured assets.
type Creative struct {
	ID           uuid.UUID    `json:"id"`
	CampaignID   uuid.UUID    `json:"campaignId"`
	Format       string       `json:"format"`
	NativeAssets NativeAssets `json:"assets"`
	Status       string       `json:"status"`
	CreatedAt    time.Time    `json:"createdAt"`
}

// NativeAssets contains the structured assets for a native ad (IAB Native v1).
type NativeAssets struct {
	// Required fields
	Headline string `json:"headline"` // Max 60 chars
	CTAText  string `json:"cta_text"` // Max 20 chars (e.g., "Shop Now", "Learn More")
	ClickURL string `json:"click_url"`

	// Optional fields
	Description  string `json:"description,omitempty"`   // Max 120 chars
	MainImageURL string `json:"main_image_url,omitempty"` // Hero image URL
	LogoURL      string `json:"logo_url,omitempty"`       // Brand logo URL
	BrandName    string `json:"brand_name,omitempty"`
}

// Validate checks that native assets meet requirements.
func (a NativeAssets) Validate() error {
	if a.Headline == "" {
		return errors.New("headline is required")
	}
	if len(a.Headline) > 60 {
		return errors.New("headline must be 60 characters or less")
	}
	if a.CTAText == "" {
		return errors.New("cta_text is required")
	}
	if len(a.CTAText) > 20 {
		return errors.New("cta_text must be 20 characters or less")
	}
	if a.ClickURL == "" {
		return errors.New("click_url is required")
	}
	if len(a.Description) > 120 {
		return errors.New("description must be 120 characters or less")
	}
	return nil
}

// ToJSON converts NativeAssets to JSON for database storage.
func (a NativeAssets) ToJSON() json.RawMessage {
	data, _ := json.Marshal(a)
	return data
}

// NativeAssetsFromJSON parses JSONB data into NativeAssets.
func NativeAssetsFromJSON(data json.RawMessage) (NativeAssets, error) {
	var assets NativeAssets
	if len(data) == 0 {
		return assets, errors.New("native_assets cannot be empty")
	}
	if err := json.Unmarshal(data, &assets); err != nil {
		return assets, err
	}
	return assets, nil
}

// IsActive returns true if the creative is active.
func (c *Creative) IsActive() bool {
	return c.Status == "active"
}

// GetDimensions returns the container dimensions for this creative's format.
func (c *Creative) GetDimensions() (int, int) {
	if dims, ok := FormatDimensions[c.Format]; ok {
		return dims.Width, dims.Height
	}
	return 0, 0
}
