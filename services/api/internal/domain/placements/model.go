package placements

import (
	"time"

	"github.com/google/uuid"
)

// Placement represents publisher inventory for native ads.
type Placement struct {
	ID           uuid.UUID `json:"id"`
	PublisherID  uuid.UUID `json:"publisherId"`
	PlacementKey string    `json:"placementKey"`
	Name         string    `json:"name"`
	WebsiteURL   string    `json:"websiteUrl"`
	Format       string    `json:"format"` // native-banner or native-billboard
	Category     string    `json:"category"`
	City         string    `json:"city"`
	Status       string    `json:"status"`
	CreatedAt    time.Time `json:"createdAt"`
}

// IsActive returns true if the placement is active.
func (p *Placement) IsActive() bool {
	return p.Status == "active"
}

// SupportsFormat checks if placement format matches the requested format.
func (p *Placement) SupportsFormat(format string) bool {
	return p.Format == format
}
