-- Users table
CREATE TABLE IF NOT EXISTS users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    email TEXT NOT NULL UNIQUE,
    password_hash TEXT NOT NULL,
    role TEXT NOT NULL CHECK (role IN ('admin', 'advertiser', 'publisher')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_role ON users(role);

-- Campaigns table
CREATE TABLE IF NOT EXISTS campaigns (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    advertiser_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'paused', 'completed')),
    budget_total NUMERIC(12, 2) NOT NULL DEFAULT 0,
    budget_daily NUMERIC(12, 2) NOT NULL DEFAULT 0,
    spent_total NUMERIC(12, 2) NOT NULL DEFAULT 0,
    cpc NUMERIC(8, 4) NOT NULL DEFAULT 0,
    start_at TIMESTAMPTZ NOT NULL,
    end_at TIMESTAMPTZ NOT NULL,
    targeting JSONB DEFAULT '{}',
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_campaigns_advertiser_id ON campaigns(advertiser_id);
CREATE INDEX idx_campaigns_status_dates ON campaigns(status, start_at, end_at);
CREATE INDEX idx_campaigns_active_lookup ON campaigns(status, start_at, end_at, spent_total, budget_total) 
    WHERE status = 'active';

-- Creatives table
CREATE TABLE IF NOT EXISTS creatives (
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
CREATE INDEX idx_creatives_serving ON creatives(campaign_id, format, width, height, status) 
    WHERE status = 'active';

-- Placements table
CREATE TABLE IF NOT EXISTS placements (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    publisher_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    placement_key TEXT NOT NULL UNIQUE,
    name TEXT NOT NULL,
    website_url TEXT,
    format TEXT NOT NULL,
    formats TEXT[] DEFAULT '{}',
    category TEXT,
    city TEXT,
    status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'paused')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_placements_publisher_id ON placements(publisher_id);
CREATE UNIQUE INDEX idx_placements_key ON placements(placement_key);
CREATE INDEX idx_placements_status ON placements(status);

-- Impressions table with dedupe support
CREATE TABLE IF NOT EXISTS impressions (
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

-- Clicks table
CREATE TABLE IF NOT EXISTS clicks (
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
