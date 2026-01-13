package campaigns

import (
	"encoding/json"
	"time"

	"github.com/google/uuid"
)

// Campaign represents an advertiser's campaign configuration.
type Campaign struct {
	ID           uuid.UUID `json:"id"`
	AdvertiserID uuid.UUID `json:"advertiserId"`
	Name         string    `json:"name"`
	Status       string    `json:"status"`
	Target       Targeting `json:"target"`
	BudgetTotal  float64   `json:"budgetTotal"`
	BudgetDaily  float64   `json:"budgetDaily"`
	Spent        float64   `json:"spent"`
	CPC          float64   `json:"cpc"`
	StartDate    time.Time `json:"startDate"`
	EndDate      time.Time `json:"endDate"`
	CreatedAt    time.Time `json:"createdAt"`
}

// Targeting defines optional filters for a campaign.
type Targeting struct {
	Cities     []string `json:"cities"`
	Categories []string `json:"categories"`
}

// ToJSON converts Targeting to JSON for database storage.
func (t Targeting) ToJSON() json.RawMessage {
	data, _ := json.Marshal(t)
	return data
}

// TargetingFromJSON converts JSON to Targeting struct.
func TargetingFromJSON(data json.RawMessage) Targeting {
	var t Targeting
	if len(data) > 0 {
		_ = json.Unmarshal(data, &t)
	}
	// Ensure slices are not nil
	if t.Cities == nil {
		t.Cities = []string{}
	}
	if t.Categories == nil {
		t.Categories = []string{}
	}
	return t
}
