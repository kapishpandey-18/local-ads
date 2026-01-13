-- Rollback: Revert native ads to banner-style creatives

-- Drop tracking tables first (foreign key dependencies)
DROP TABLE IF EXISTS clicks;
DROP TABLE IF EXISTS impressions;
DROP TABLE IF EXISTS creatives;

-- Recreate old banner-style creatives table
CREATE TABLE creatives (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    campaign_id UUID NOT NULL REFERENCES campaigns(id) ON DELETE CASCADE,
    image_url TEXT NOT NULL,
    click_url TEXT NOT NULL,
    format TEXT NOT NULL,
    width INTEGER NOT NULL,
    height INTEGER NOT NULL,
    status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'paused')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_creatives_campaign_id ON creatives(campaign_id);
CREATE INDEX idx_creatives_format_status ON creatives(format, status);

-- Recreate impressions table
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

-- Recreate clicks table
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

-- Restore formats column on placements
ALTER TABLE placements ADD COLUMN formats TEXT[] DEFAULT '{}';
ALTER TABLE placements DROP CONSTRAINT IF EXISTS placements_format_check;
