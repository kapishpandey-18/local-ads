package metrics

import (
	"crypto/sha256"
	"fmt"
	"time"

	"github.com/google/uuid"
)

// Impression represents an ad impression event.
type Impression struct {
	ID           uuid.UUID  `json:"id"`
	AdID         string     `json:"adId"`
	CampaignID   *uuid.UUID `json:"campaignId,omitempty"`
	CreativeID   *uuid.UUID `json:"creativeId,omitempty"`
	PlacementKey string     `json:"placementKey"`
	PlacementID  *uuid.UUID `json:"placementId,omitempty"`
	SiteID       string     `json:"siteId"`
	PublisherID  *uuid.UUID `json:"publisherId,omitempty"`
	DedupeKey    string     `json:"dedupeKey"`
	CreatedAt    time.Time  `json:"createdAt"`
}

// Click represents an ad click event.
type Click struct {
	ID           uuid.UUID  `json:"id"`
	AdID         string     `json:"adId"`
	CampaignID   *uuid.UUID `json:"campaignId,omitempty"`
	CreativeID   *uuid.UUID `json:"creativeId,omitempty"`
	PlacementKey string     `json:"placementKey"`
	PlacementID  *uuid.UUID `json:"placementId,omitempty"`
	PublisherID  *uuid.UUID `json:"publisherId,omitempty"`
	CreatedAt    time.Time  `json:"createdAt"`
}

// GenerateDedupeKey creates a dedupe key for impression deduplication.
// The key is based on sha256(ad_id + ":" + creative_id + ":" + placement_key + ":" + floor(timestamp/1s))
// This ensures duplicate impressions within the same second are ignored.
func GenerateDedupeKey(adID string, creativeID uuid.UUID, placementKey string, timestamp time.Time) string {
	// Floor timestamp to the second
	unixSec := timestamp.Unix()
	input := fmt.Sprintf("%s:%s:%s:%d", adID, creativeID.String(), placementKey, unixSec)
	hash := sha256.Sum256([]byte(input))
	return fmt.Sprintf("%x", hash)
}
