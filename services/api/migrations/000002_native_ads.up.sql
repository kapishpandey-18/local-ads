-- Migration: Convert to Native Ads v1 (IAB-style)
-- Supports: native-banner (320x50), native-billboard (300x250)

-- Step 1: Drop old creatives table and recreate with native_assets
DROP TABLE IF EXISTS clicks;
DROP TABLE IF EXISTS impressions;
DROP TABLE IF EXISTS creatives;

-- Step 2: Create new creatives table with native_assets JSONB
CREATE TABLE creatives (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    campaign_id UUID NOT NULL REFERENCES campaigns(id) ON DELETE CASCADE,
    format TEXT NOT NULL CHECK (format IN ('native-banner', 'native-billboard')),
    native_assets JSONB NOT NULL,
    status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'paused')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Indexes for creatives
CREATE INDEX idx_creatives_campaign_id ON creatives(campaign_id);
CREATE INDEX idx_creatives_format_status ON creatives(format, status);
CREATE INDEX idx_creatives_serving ON creatives(campaign_id, format, status) 
    WHERE status = 'active';
CREATE INDEX idx_creatives_native_assets ON creatives USING gin(native_assets);

-- Step 3: Update placements to use single native format
ALTER TABLE placements DROP COLUMN IF EXISTS formats;
ALTER TABLE placements DROP CONSTRAINT IF EXISTS placements_format_check;
ALTER TABLE placements ADD CONSTRAINT placements_format_check 
    CHECK (format IN ('native-banner', 'native-billboard'));

-- Step 4: Recreate impressions table
CREATE TABLE impressions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    ad_id TEXT NOT NULL,
    campaign_id UUID REFERENCES campaigns(id) ON DELETE SET NULL,
    creative_id UUID REFERENCES creatives(id) ON DELETE SET NULL,
    publisher_id UUID REFERENCES users(id) ON DELETE SET NULL,
    placement_id UUID REFERENCES placements(id) ON DELETE SET NULL,
    placement_key TEXT NOT NULL,
    site_id TEXT,
    dedupe_key TEXT NOT NULL UNIQUE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_impressions_campaign_created ON impressions(campaign_id, created_at DESC);
CREATE INDEX idx_impressions_publisher_created ON impressions(publisher_id, created_at DESC);
CREATE INDEX idx_impressions_placement_created ON impressions(placement_id, created_at DESC);
CREATE INDEX idx_impressions_creative ON impressions(creative_id);

-- Step 5: Recreate clicks table
CREATE TABLE clicks (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    ad_id TEXT NOT NULL,
    campaign_id UUID REFERENCES campaigns(id) ON DELETE SET NULL,
    creative_id UUID REFERENCES creatives(id) ON DELETE SET NULL,
    publisher_id UUID REFERENCES users(id) ON DELETE SET NULL,
    placement_id UUID REFERENCES placements(id) ON DELETE SET NULL,
    placement_key TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_clicks_campaign_created ON clicks(campaign_id, created_at DESC);
CREATE INDEX idx_clicks_publisher_created ON clicks(publisher_id, created_at DESC);
CREATE INDEX idx_clicks_placement_created ON clicks(placement_id, created_at DESC);
CREATE INDEX idx_clicks_creative ON clicks(creative_id);

-- Add comment for documentation
COMMENT ON TABLE creatives IS 'Native ad creatives (IAB Native v1). Formats: native-banner (320x50), native-billboard (300x250)';
COMMENT ON COLUMN creatives.native_assets IS 'JSONB with: headline (req), cta_text (req), click_url (req), description (opt), main_image_url (opt), logo_url (opt), brand_name (opt)';
