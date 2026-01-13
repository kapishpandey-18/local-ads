package ads

import (
	"context"
	"errors"
	"math/rand"

	"github.com/google/uuid"
	"kridaiads.local/backend/internal/domain/campaigns"
	"kridaiads.local/backend/internal/domain/creatives"
)

var (
	ErrNoActiveCampaigns = errors.New("no active campaigns")
	ErrNoMatchingAds     = errors.New("no matching native ads")
	ErrInvalidFormat     = errors.New("invalid native ad format")
)

// Service contains the native ad selection logic.
type Service struct {
	campaigns *campaigns.Repository
	creatives *creatives.Repository
}

// NativeAdResponse is returned to the handler for native ads.
type NativeAdResponse struct {
	CampaignID uuid.UUID
	Creative   *creatives.Creative
}

func NewService(cRepo *campaigns.Repository, crRepo *creatives.Repository) *Service {
	return &Service{
		campaigns: cRepo,
		creatives: crRepo,
	}
}

// FindNativeAd selects a native ad creative that matches the placement format.
func (s *Service) FindNativeAd(ctx context.Context, format string, filters map[string]string) (*NativeAdResponse, error) {
	// Validate format is a supported native format
	if !creatives.IsValidFormat(format) {
		return nil, ErrInvalidFormat
	}

	// Find eligible campaigns with targeting
	active, err := s.campaigns.ListActive(ctx, filters)
	if err != nil {
		return nil, err
	}
	if len(active) == 0 {
		return nil, ErrNoActiveCampaigns
	}

	// Extract campaign IDs
	campaignIDs := make([]uuid.UUID, len(active))
	for i, c := range active {
		campaignIDs[i] = c.ID
	}

	// Find native creatives matching format
	matchingCreatives, err := s.creatives.FindActiveByFormat(ctx, campaignIDs, format)
	if err != nil {
		return nil, err
	}
	if len(matchingCreatives) == 0 {
		return nil, ErrNoMatchingAds
	}

	// Random selection (no bidding in v1)
	selected := matchingCreatives[rand.Intn(len(matchingCreatives))]
	return &NativeAdResponse{
		CampaignID: selected.CampaignID,
		Creative:   &selected,
	}, nil
}
