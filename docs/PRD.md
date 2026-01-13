# Product Requirements Document (PRD)
# KridAI Local Ads Platform

**Version:** 2.0  
**Last Updated:** January 13, 2026  
**Status:** Active Development  
**Product Owner:** KridAI Team

---

## Table of Contents
1. [Executive Summary](#executive-summary)
2. [Product Vision & Objectives](#product-vision--objectives)
3. [Target Users](#target-users)
4. [User Stories](#user-stories)
5. [Functional Requirements](#functional-requirements)
6. [Technical Requirements](#technical-requirements)
7. [Non-Functional Requirements](#non-functional-requirements)
8. [System Architecture](#system-architecture)
9. [User Flows](#user-flows)
10. [API Specifications](#api-specifications)
11. [Data Models](#data-models)
12. [Security & Privacy](#security--privacy)
13. [Success Metrics](#success-metrics)
14. [Future Enhancements](#future-enhancements)
15. [Release Plan](#release-plan)

---

## Executive Summary

**KridAI Local Ads** is a self-hosted, full-stack advertising platform that connects local advertisers with website publishers using **IAB-style Native Ads**. The platform enables advertisers to create targeted native ad campaigns while allowing publishers to monetize their web traffic through non-intrusive, content-integrated advertising.

### Key Features
- Multi-tenant native ad serving platform
- Role-based user management (Advertiser, Publisher, Admin)
- Real-time ad selection with geo and category targeting
- **Native Ads Only** - IAB-compliant native ad formats
- Campaign budget management with atomic CPC tracking
- Embeddable SDK for easy publisher integration
- Comprehensive analytics dashboard
- Impression deduplication and click tracking

### Technology Stack
- **Backend:** Go 1.21+ with Gin framework
- **Frontend:** React 19 + TypeScript with Vite
- **Database:** PostgreSQL 16+ with pgx driver
- **Query Generation:** sqlc for type-safe database access
- **Migrations:** golang-migrate/migrate v4
- **SDK:** TypeScript Web Components
- **Authentication:** JWT-based with RBAC

### Supported Ad Formats (v1)
| Format | Container Size | Use Case |
|--------|---------------|----------|
| `native-billboard` | 300×250 | Sidebar, in-content |
| `native-banner` | 320×50 | Mobile header, footer |

> **Note:** Image-only banner ads are NOT supported. All ads are native with structured assets.

---

## Product Vision & Objectives

### Vision Statement
To provide small to medium businesses with an affordable, self-hosted native advertising platform that gives them complete control over their ad data and campaigns while enabling local publishers to monetize their content effectively with non-intrusive native ads.

### Business Objectives
1. **Democratize Ad Tech**: Make enterprise-grade native ad serving accessible to SMBs
2. **Data Privacy**: Enable companies to own their advertising data completely
3. **Cost Reduction**: Eliminate dependency on expensive third-party ad networks
4. **Local Focus**: Optimize for local/regional advertising markets
5. **Easy Integration**: Minimal technical barrier for publishers
6. **Native-First**: Focus on non-intrusive, content-integrated advertising

### Success Criteria
- Onboard 50+ advertisers in first 6 months
- Serve 1M+ native ad impressions per month
- Achieve 95%+ ad serving uptime
- SDK integration time < 5 minutes
- Average campaign CTR > 0.8% (higher due to native format)

---

## Target Users

### Primary Personas

#### 1. **Laura - Small Business Advertiser**
- **Background:** Owns a local bakery chain
- **Goals:** Increase foot traffic, promote seasonal offers with engaging native ads
- **Pain Points:** Google Ads too expensive, lacks local targeting, intrusive banner ads
- **Tech Savvy:** Low to Medium
- **Needs:** Simple campaign creation, clear ROI metrics, native ad builder

#### 2. **Marcus - Publisher/Blogger**
- **Background:** Runs a local news/lifestyle website
- **Goals:** Monetize traffic with non-intrusive ads that match site design
- **Pain Points:** Banner ads hurt UX, AdSense revenue too low, complex integrations
- **Tech Savvy:** Medium
- **Needs:** Easy integration, native ads that blend with content, reliable payouts

#### 3. **Sarah - Marketing Manager**
- **Background:** Manages digital marketing for regional brand
- **Goals:** Multi-location campaigns with native ad creatives, detailed analytics
- **Pain Points:** Fragmented platforms, poor targeting options, banner blindness
- **Tech Savvy:** High
- **Needs:** Advanced targeting, native asset management, API access

#### 4. **Admin - Platform Operator**
- **Background:** System administrator or platform owner
- **Goals:** Monitor system health, prevent fraud, optimize performance
- **Tech Savvy:** High
- **Needs:** System-wide analytics, user management, alert system

---

## User Stories

### Advertiser Stories

#### Epic: Campaign Management
- **AS-001:** As an advertiser, I want to create a new ad campaign with budget, CPC, and duration, so I can control my spending
- **AS-002:** As an advertiser, I want to pause/resume campaigns, so I can control when ads run
- **AS-003:** As an advertiser, I want to set daily budget caps, so I don't overspend
- **AS-004:** As an advertiser, I want to duplicate existing campaigns, so I can quickly create similar campaigns

#### Epic: Native Creative Management
- **AS-101:** As an advertiser, I want to create native ad creatives with headline, description, CTA, and images, so my ads engage users
- **AS-102:** As an advertiser, I want to preview my native creatives, so I can verify they look correct
- **AS-103:** As an advertiser, I want to A/B test different native creatives, so I can optimize performance
- **AS-104:** As an advertiser, I want to choose native ad formats (billboard or banner), so my ads fit different placements

#### Epic: Targeting
- **AS-201:** As an advertiser, I want to target specific cities, so I reach local audiences
- **AS-202:** As an advertiser, I want to target by category (tech, food, lifestyle), so I reach relevant users
- **AS-203:** As an advertiser, I want to exclude certain placements, so I control where ads appear
- **AS-204:** As an advertiser, I want to schedule campaigns for specific times/days, so I optimize ad delivery

#### Epic: Analytics
- **AS-301:** As an advertiser, I want to view impressions and clicks per campaign, so I can measure reach
- **AS-302:** As an advertiser, I want to see CTR (Click-Through Rate), so I can evaluate creative performance
- **AS-303:** As an advertiser, I want to see spend vs. budget, so I can track costs
- **AS-304:** As an advertiser, I want to export analytics data, so I can create custom reports

### Publisher Stories

#### Epic: Placement Management
- **PS-001:** As a publisher, I want to create ad placements for different pages, so I can monetize various sections
- **PS-002:** As a publisher, I want to specify native ad format (billboard or banner), so ads fit my design
- **PS-003:** As a publisher, I want to categorize placements, so relevant ads are served
- **PS-004:** As a publisher, I want to get integration code, so I can easily add native ads to my site

#### Epic: Revenue & Analytics
- **PS-101:** As a publisher, I want to see total impressions and clicks, so I can track traffic value
- **PS-102:** As a publisher, I want to see revenue per placement, so I can optimize ad positions
- **PS-103:** As a publisher, I want to see top-performing native ad formats, so I can adjust my strategy
- **PS-104:** As a publisher, I want payment history, so I can reconcile earnings

#### Epic: Ad Quality Control
- **PS-201:** As a publisher, I want to block specific advertisers, so I control content quality
- **PS-202:** As a publisher, I want to preview native ads before they go live, so I maintain brand safety
- **PS-203:** As a publisher, I want to set minimum CPM rates, so I ensure profitable monetization

### Admin Stories

#### Epic: System Management
- **AD-001:** As an admin, I want to view all users, so I can manage the platform
- **AD-002:** As an admin, I want to approve/reject new registrations, so I prevent fraud
- **AD-003:** As an admin, I want to suspend problematic accounts, so I maintain platform quality
- **AD-004:** As an admin, I want to view system health metrics, so I ensure uptime

#### Epic: Platform Analytics
- **AD-101:** As an admin, I want to see total impressions/clicks across the platform, so I measure growth
- **AD-102:** As an admin, I want to see revenue metrics, so I track business performance
- **AD-103:** As an admin, I want to identify top advertisers and publishers, so I can optimize partnerships
- **AD-104:** As an admin, I want to detect anomalies (fraud, bot traffic), so I maintain quality

### Authentication Stories

#### Epic: User Management
- **AU-001:** As a new user, I want to register with email/password, so I can access the platform
- **AU-002:** As a user, I want to log in securely, so my account is protected
- **AU-003:** As a user, I want to reset my password, so I can recover access
- **AU-004:** As a user, I want to update my profile, so I can keep information current

---

## Functional Requirements

### 1. Authentication & Authorization

#### FR-1.1: User Registration
- **Priority:** P0 (Must Have)
- **Description:** Users can create accounts with email/password and role selection
- **Acceptance Criteria:**
  - Email format validation
  - Password minimum 6 characters
  - Role selection: Advertiser, Publisher
  - Unique email constraint (PostgreSQL UNIQUE)
  - Password hashing (bcrypt, cost=12)
  - Email verification (future)
  
#### FR-1.2: User Login
- **Priority:** P0 (Must Have)
- **Description:** Users authenticate with credentials and receive JWT token
- **Acceptance Criteria:**
  - Email + password validation
  - JWT token generation (24-hour expiry)
  - Token includes user ID (UUID) and role
  - Failed login error messages
  - Token stored in browser localStorage

#### FR-1.3: Role-Based Access Control
- **Priority:** P0 (Must Have)
- **Description:** Routes and API endpoints protected by user role
- **Acceptance Criteria:**
  - Advertiser-only endpoints require advertiser role
  - Publisher-only endpoints require publisher role
  - Admin endpoints require admin role
  - Unauthorized access returns 403 Forbidden
  - Protected routes redirect to login if no token

### 2. Campaign Management (Advertiser)

#### FR-2.1: Create Campaign
- **Priority:** P0 (Must Have)
- **Description:** Advertisers can create new ad campaigns
- **Acceptance Criteria:**
  - Required fields: name, budgetTotal, budgetDaily, cpc, startDate, endDate
  - Optional fields: targeting (cities, categories)
  - Status defaults to "active"
  - Validation: endDate > startDate
  - Validation: budgetDaily ≤ budgetTotal
  - Campaign tied to advertiser ID (UUID)
  - CPC (Cost Per Click) must be positive

#### FR-2.2: List Campaigns
- **Priority:** P0 (Must Have)
- **Description:** Advertisers view their campaigns
- **Acceptance Criteria:**
  - Returns only campaigns owned by authenticated user
  - Sorted by creation date (newest first)
  - Includes basic stats (impressions, clicks, spent)
  - Pagination support (future)

#### FR-2.3: Update Campaign Status
- **Priority:** P1 (Should Have)
- **Description:** Advertisers can pause/resume campaigns
- **Acceptance Criteria:**
  - Status toggle: active ↔ paused
  - Paused campaigns don't serve ads
  - Status change logged with timestamp

#### FR-2.4: Campaign Statistics
- **Priority:** P0 (Must Have)
- **Description:** View detailed campaign performance
- **Acceptance Criteria:**
  - Metrics: impressions, clicks, CTR, spent, budget remaining
  - Time-series data (daily breakdown)
  - Filterable by date range
  - Creative-level breakdown

### 3. Native Creative Management (Advertiser)

#### FR-3.1: Create Native Creative
- **Priority:** P0 (Must Have)
- **Description:** Advertisers create native ad creatives with structured assets
- **Acceptance Criteria:**
  - Linked to campaign ID (UUID)
  - Required fields: format, native_assets (JSONB)
  - Format validation: "native-banner" or "native-billboard"
  - Native assets validation (application layer):
    - `headline` (required, max 60 chars)
    - `cta_text` (required, max 20 chars)
    - `click_url` (required, valid URL)
    - `description` (optional, max 120 chars)
    - `main_image_url` (optional, valid URL)
    - `logo_url` (optional, valid URL)
    - `brand_name` (optional)
  - Status: active/paused

#### FR-3.2: List Creatives
- **Priority:** P0 (Must Have)
- **Description:** View all creatives for a campaign
- **Acceptance Criteria:**
  - Filtered by campaign ID
  - Displays native asset preview
  - Shows status and performance metrics
  - Edit/delete actions

### 4. Placement Management (Publisher)

#### FR-4.1: Create Placement
- **Priority:** P0 (Must Have)
- **Description:** Publishers create ad slots for native ads
- **Acceptance Criteria:**
  - Required fields: websiteUrl, format, placementKey
  - Format must be exactly ONE of: "native-banner" or "native-billboard"
  - Auto-generated unique placementKey if not provided
  - Optional fields: city, category
  - Status defaults to "active"

#### FR-4.2: Get Integration Code
- **Priority:** P0 (Must Have)
- **Description:** Provide SDK snippet for website integration
- **Acceptance Criteria:**
  - HTML code snippet with placement-key and format
  - Pre-filled format and optional targeting
  - Copy-to-clipboard functionality
  - Installation instructions

#### FR-4.3: Placement Statistics
- **Priority:** P0 (Must Have)
- **Description:** View placement performance
- **Acceptance Criteria:**
  - Metrics: impressions, clicks, CTR, estimated revenue
  - Time-series data
  - Top-performing ads

### 5. Native Ad Serving (Core Engine)

#### FR-5.1: Ad Selection Algorithm
- **Priority:** P0 (Must Have)
- **Description:** Real-time native ad selection based on placement requirements
- **Acceptance Criteria:**
  - Validate placement exists and is active
  - Match format EXACTLY (native-banner or native-billboard)
  - Filter by active campaigns (startDate ≤ now ≤ endDate)
  - Filter by budget (spent < budgetTotal)
  - Apply targeting (city, category match if specified)
  - Find creatives with matching format and status=active
  - Random selection from eligible creatives
  - Return 204 No Content if no ads available

#### FR-5.2: Native Ad Response
- **Priority:** P0 (Must Have)
- **Description:** API returns native ad data to SDK
- **Acceptance Criteria:**
  - Response fields: adId, creativeId, format, assets (JSONB), track URLs
  - Response time < 100ms (P95)
  - Includes tracking URLs (impression, click redirect)
  - CORS headers for cross-origin requests
  - **NO image-only ads** - all responses include native assets

#### FR-5.3: Click Redirect with CPC
- **Priority:** P0 (Must Have)
- **Description:** Track clicks, update budget atomically, and redirect to advertiser URL
- **Acceptance Criteria:**
  - Accept adId, creativeId, placementId (UUIDs)
  - Record click event in database
  - **Atomically** increment campaign spent by CPC
  - Budget check: spent + cpc <= budget_total (or reject)
  - Redirect to creative.native_assets.click_url
  - HTTP 302 redirect
  - Handle budget exhausted gracefully (403)

### 6. Tracking & Metrics

#### FR-6.1: Impression Tracking with Deduplication
- **Priority:** P0 (Must Have)
- **Description:** Record when native ad is displayed with deduplication
- **Acceptance Criteria:**
  - Triggered automatically by SDK on ad load
  - Store: adId, campaignId, creativeId, publisherId, placementId, placementKey, timestamp
  - Non-blocking (fire-and-forget from SDK perspective)
  - **Deduplicate rapid duplicates (< 1 second)** using:
    - `dedupe_key = sha256(ad_id + ":" + creative_id + ":" + placement_id + ":" + floor(timestamp/1s))`
    - PostgreSQL `ON CONFLICT DO NOTHING` on unique dedupe_key

#### FR-6.2: Click Tracking with Atomic Budget Update
- **Priority:** P0 (Must Have)
- **Description:** Record when native ad is clicked with atomic CPC deduction
- **Acceptance Criteria:**
  - Triggered on click redirect
  - Store: adId, campaignId, creativeId, publisherId, placementId, timestamp
  - **Atomic transaction:**
    1. Insert click event
    2. UPDATE campaign SET spent = spent + cpc WHERE spent + cpc <= budget_total
  - If no rows updated, campaign budget is exhausted

#### FR-6.3: Analytics Aggregation
- **Priority:** P1 (Should Have)
- **Description:** Pre-compute daily aggregates for performance
- **Acceptance Criteria:**
  - Daily rollups per campaign
  - Daily rollups per placement
  - Cached for 1 hour
  - Background job runs at midnight

### 7. Dashboard UI

#### FR-7.1: Advertiser Dashboard
- **Priority:** P0 (Must Have)
- **Description:** Overview of campaign performance
- **Acceptance Criteria:**
  - Summary cards: total impressions, clicks, CTR, spend
  - Campaign list with key metrics
  - Quick actions: create campaign, pause/resume
  - Native creative builder/preview
  - Date range filter
  - Responsive design (mobile-friendly)

#### FR-7.2: Publisher Dashboard
- **Priority:** P0 (Must Have)
- **Description:** Overview of placement revenue
- **Acceptance Criteria:**
  - Summary cards: impressions, clicks, revenue
  - Placement list with performance
  - Quick actions: create placement, get code
  - Native ad format selector
  - Date range filter
  - Revenue charts

#### FR-7.3: Admin Dashboard
- **Priority:** P1 (Should Have)
- **Description:** Platform-wide metrics and management
- **Acceptance Criteria:**
  - Total users by role
  - Platform-wide impressions/clicks
  - Top advertisers and publishers
  - System health indicators
  - User management tools

### 8. SDK (Publisher Integration)

#### FR-8.1: Web Component
- **Priority:** P0 (Must Have)
- **Description:** Custom HTML element for easy native ad integration
- **Acceptance Criteria:**
  - Tag: `<kridai-ads>`
  - Attributes: placement-key (required), placement-format (required: native-banner|native-billboard), city, category
  - Shadow DOM isolation
  - No dependencies (vanilla JavaScript)
  - Bundle size < 20KB

#### FR-8.2: Native Ad Rendering
- **Priority:** P0 (Must Have)
- **Description:** Display native ad creative in container
- **Acceptance Criteria:**
  - Loading skeleton during fetch
  - Render native assets (headline, description, CTA, images)
  - Responsive layout based on format (320×50 or 300×250)
  - Click tracking on CTA/container
  - Error state if no ad available
  - Configurable styling via CSS variables

#### FR-8.3: Automatic Tracking
- **Priority:** P0 (Must Have)
- **Description:** SDK handles impression/click tracking
- **Acceptance Criteria:**
  - Impression tracked on successful ad load
  - Click tracked via redirect URL
  - Retry logic for failed tracking calls
  - Privacy: no third-party cookies

---

## Technical Requirements

### Backend (Go)

#### TR-1.1: Technology Stack
- **Language:** Go 1.21+
- **Framework:** Gin (HTTP router)
- **Database Driver:** pgx/v5 (PostgreSQL)
- **Query Generation:** sqlc (type-safe SQL)
- **Migrations:** golang-migrate/migrate v4
- **Authentication:** golang-jwt/jwt v5
- **Logging:** uber/zap (structured JSON)
- **Environment:** godotenv
- **UUID:** google/uuid

#### TR-1.2: Project Structure
```
services/api/
├── cmd/server/main.go          # Application entry point
├── internal/
│   ├── config/config.go        # Environment configuration
│   ├── db/
│   │   ├── queries/*.sql       # sqlc query definitions
│   │   └── sqlc/               # Generated Go code
│   ├── domain/
│   │   ├── ads/service.go      # Ad selection logic
│   │   ├── campaigns/          # Campaign domain
│   │   ├── creatives/          # Creative domain (native assets)
│   │   ├── placements/         # Placement domain
│   │   ├── users/              # User domain
│   │   └── metrics/            # Tracking domain
│   ├── http/
│   │   ├── handlers/           # HTTP request handlers
│   │   ├── middleware/         # Auth, CORS middleware
│   │   └── router.go           # Route definitions
│   └── infra/
│       ├── postgres/client.go  # Database connection pool
│       └── logger/logger.go    # Logging setup
├── migrations/                  # SQL migration files
├── docker-compose.yml          # Local PostgreSQL
├── Makefile                    # Development commands
├── sqlc.yaml                   # sqlc configuration
└── go.mod                      # Go modules
```

#### TR-1.3: Configuration
- Environment variables via .env file
- Required: `DATABASE_URL`, `JWT_SECRET`, `PORT`
- Optional: `LOG_LEVEL`, `CORS_ORIGINS`

```bash
# Example .env
DATABASE_URL=postgres://kridai:kridai123@localhost:5432/kridai_ads?sslmode=disable
JWT_SECRET=your-super-secret-key-here
PORT=8080
LOG_LEVEL=info
```

#### TR-1.4: PostgreSQL Schema & Indexes

```sql
-- Users table
CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    email TEXT UNIQUE NOT NULL,
    password_hash TEXT NOT NULL,
    role TEXT NOT NULL CHECK (role IN ('admin', 'advertiser', 'publisher')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX idx_users_email ON users (email);

-- Campaigns table
CREATE TABLE campaigns (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    advertiser_id UUID NOT NULL REFERENCES users(id),
    name TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'paused', 'completed')),
    budget_total DECIMAL(12,2) NOT NULL,
    budget_daily DECIMAL(12,2) NOT NULL,
    spent DECIMAL(12,2) NOT NULL DEFAULT 0,
    cpc DECIMAL(10,4) NOT NULL,
    start_date TIMESTAMPTZ NOT NULL,
    end_date TIMESTAMPTZ NOT NULL,
    targeting JSONB,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX idx_campaigns_advertiser ON campaigns (advertiser_id);
CREATE INDEX idx_campaigns_status_dates ON campaigns (status, start_date, end_date);
CREATE INDEX idx_campaigns_active ON campaigns (status) WHERE status = 'active';

-- Creatives table (Native Ads)
CREATE TABLE creatives (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    campaign_id UUID NOT NULL REFERENCES campaigns(id),
    format TEXT NOT NULL CHECK (format IN ('native-banner', 'native-billboard')),
    native_assets JSONB NOT NULL,
    status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'paused')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX idx_creatives_campaign ON creatives (campaign_id);
CREATE INDEX idx_creatives_format_status ON creatives (format, status);
CREATE INDEX idx_creatives_serving ON creatives (campaign_id, format, status) WHERE status = 'active';
CREATE INDEX idx_creatives_native_assets ON creatives USING GIN (native_assets);

-- Placements table
CREATE TABLE placements (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    publisher_id UUID NOT NULL REFERENCES users(id),
    placement_key TEXT UNIQUE NOT NULL,
    website_url TEXT NOT NULL,
    format TEXT NOT NULL CHECK (format IN ('native-banner', 'native-billboard')),
    category TEXT,
    city TEXT,
    status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'paused')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE UNIQUE INDEX idx_placements_key ON placements (placement_key);
CREATE INDEX idx_placements_publisher ON placements (publisher_id);

-- Impressions table (with deduplication)
CREATE TABLE impressions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    ad_id UUID NOT NULL,
    campaign_id UUID NOT NULL REFERENCES campaigns(id),
    creative_id UUID NOT NULL REFERENCES creatives(id),
    publisher_id UUID REFERENCES users(id),
    placement_id UUID REFERENCES placements(id),
    placement_key TEXT NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    dedupe_key TEXT UNIQUE NOT NULL
);
CREATE INDEX idx_impressions_campaign ON impressions (campaign_id, created_at DESC);
CREATE INDEX idx_impressions_publisher ON impressions (publisher_id, created_at DESC);
CREATE INDEX idx_impressions_placement ON impressions (placement_id, created_at DESC);

-- Clicks table
CREATE TABLE clicks (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    ad_id UUID NOT NULL,
    campaign_id UUID NOT NULL REFERENCES campaigns(id),
    creative_id UUID NOT NULL REFERENCES creatives(id),
    publisher_id UUID REFERENCES users(id),
    placement_id UUID REFERENCES placements(id),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX idx_clicks_campaign ON clicks (campaign_id, created_at DESC);
CREATE INDEX idx_clicks_publisher ON clicks (publisher_id, created_at DESC);
```

### Frontend (React)

#### TR-2.1: Technology Stack
- **Framework:** React 19
- **Language:** TypeScript 5.9
- **Build Tool:** Vite 7
- **Styling:** Tailwind CSS 3.4
- **Routing:** React Router v7
- **HTTP Client:** Fetch API

#### TR-2.2: State Management
- React Context for auth state
- Local state with useState/useReducer
- No global state library (initially)

#### TR-2.3: Build Output
- Static files in `/dist`
- Code splitting by route
- Asset hashing for cache busting
- Minified production builds

### SDK

#### TR-3.1: Technology Stack
- **Language:** TypeScript 5.9
- **Build Tool:** tsup
- **API:** Web Components API (Custom Elements)
- **Output:** ES module + IIFE bundle

#### TR-3.2: Browser Support
- Chrome/Edge 88+
- Firefox 85+
- Safari 14+
- No IE11 support

#### TR-3.3: Bundle Size
- Target: < 20KB gzipped
- Tree-shakeable
- No external dependencies

### Infrastructure

#### TR-4.1: Database
- **PostgreSQL 16+**
- Local via Docker or cloud-hosted (Supabase, Neon, AWS RDS)
- Connection pooling via pgxpool
- Automated backups in production

#### TR-4.2: Local Development
```yaml
# docker-compose.yml
services:
  postgres:
    image: postgres:16-alpine
    ports:
      - "5432:5432"
    environment:
      POSTGRES_USER: kridai
      POSTGRES_PASSWORD: kridai123
      POSTGRES_DB: kridai_ads
    volumes:
      - postgres_data:/var/lib/postgresql/data
```

#### TR-4.3: Makefile Commands
```makefile
db-up:          # Start PostgreSQL container
db-down:        # Stop PostgreSQL container
migrate-up:     # Apply all migrations
migrate-down:   # Rollback last migration
sqlc-gen:       # Generate Go code from SQL
test:           # Run unit tests
run:            # Start API server
setup:          # Full setup (db-up, migrate-up, sqlc-gen)
```

#### TR-4.4: Deployment
- Backend: Single Go binary
- Frontend: Static file hosting (Nginx/Caddy/Vercel)
- SDK: CDN distribution
- Docker support included

#### TR-4.5: Monitoring
- Structured JSON logging (Zap)
- Log aggregation (future: ELK stack)
- Health check endpoint: `GET /health` (includes DB ping)
- Metrics endpoint (future: Prometheus)

---

## Non-Functional Requirements

### Performance

#### NFR-1.1: Ad Serving Latency
- **Requirement:** P95 response time < 100ms
- **Measurement:** From API request to response
- **Impact:** User experience, page load time

#### NFR-1.2: Dashboard Load Time
- **Requirement:** Initial page load < 2 seconds
- **Measurement:** First Contentful Paint (FCP)
- **Impact:** User experience

#### NFR-1.3: SDK Load Time
- **Requirement:** Script parse + execute < 50ms
- **Measurement:** Browser performance API
- **Impact:** Publisher page performance

#### NFR-1.4: Database Query Performance
- **Requirement:** 95% of queries < 50ms
- **Measurement:** PostgreSQL slow query log
- **Impact:** Overall system performance

### Scalability

#### NFR-2.1: Concurrent Requests
- **Requirement:** Handle 1000 req/sec per instance
- **Measurement:** Load testing with hey/k6
- **Impact:** Platform capacity

#### NFR-2.2: Database Scaling
- **Requirement:** Support 10M+ impressions/day
- **Measurement:** Write throughput
- **Impact:** Growth capacity

#### NFR-2.3: Horizontal Scaling
- **Requirement:** Stateless backend (can run multiple instances)
- **Measurement:** Load balancer distribution
- **Impact:** High availability

### Reliability

#### NFR-3.1: Uptime
- **Requirement:** 99.9% uptime (SLA)
- **Measurement:** Monthly uptime percentage
- **Impact:** Advertiser/publisher trust

#### NFR-3.2: Error Rate
- **Requirement:** < 0.1% error rate
- **Measurement:** 5xx responses / total requests
- **Impact:** User experience

#### NFR-3.3: Data Durability
- **Requirement:** Zero data loss
- **Measurement:** PostgreSQL replication + backups
- **Impact:** Business continuity

### Security

#### NFR-4.1: Authentication
- **Requirement:** JWT tokens with secure signing (HS256)
- **Measurement:** Token expiry enforcement (24 hours)
- **Impact:** Account security

#### NFR-4.2: Password Security
- **Requirement:** Bcrypt hashing with salt
- **Measurement:** Hash complexity (cost factor = 12)
- **Impact:** User data protection

#### NFR-4.3: HTTPS
- **Requirement:** All production traffic over TLS 1.3
- **Measurement:** SSL Labs grade A+
- **Impact:** Data in transit security

#### NFR-4.4: Input Validation
- **Requirement:** All user inputs sanitized
- **Measurement:** No SQL injection vulnerabilities (parameterized queries via sqlc)
- **Impact:** Application security

#### NFR-4.5: CORS
- **Requirement:** Whitelist allowed origins
- **Measurement:** CORS headers configured correctly
- **Impact:** API security

### Usability

#### NFR-5.1: SDK Integration Time
- **Requirement:** < 5 minutes for technical publisher
- **Measurement:** User testing
- **Impact:** Publisher adoption

#### NFR-5.2: Mobile Responsiveness
- **Requirement:** Dashboard usable on mobile devices
- **Measurement:** Viewport scaling, touch targets
- **Impact:** User accessibility

#### NFR-5.3: Error Messages
- **Requirement:** User-friendly, actionable error messages
- **Measurement:** User comprehension testing
- **Impact:** User experience

### Maintainability

#### NFR-6.1: Code Coverage
- **Requirement:** > 70% test coverage (goal)
- **Measurement:** Go test -cover
- **Impact:** Code quality

#### NFR-6.2: Documentation
- **Requirement:** All public APIs documented
- **Measurement:** GoDoc, TypeDoc
- **Impact:** Developer experience

#### NFR-6.3: Logging
- **Requirement:** Structured logs for all operations
- **Measurement:** JSON format, consistent fields
- **Impact:** Debugging, monitoring

---

## System Architecture

### High-Level Architecture

```
┌─────────────────┐
│   Advertiser    │
│    Browser      │
└────────┬────────┘
         │ HTTPS
         ↓
┌─────────────────┐        ┌──────────────┐
│    Dashboard    │        │   SDK (JS)   │
│  (React SPA)    │        │ Web Component│
└────────┬────────┘        └──────┬───────┘
         │                        │
         │ REST API               │ REST API
         │ (JWT Auth)             │ (Public)
         ↓                        ↓
┌──────────────────────────────────────┐
│           Backend (Go/Gin)           │
│  ┌──────────┐  ┌──────────────────┐ │
│  │ Handlers │→ │    Services      │ │
│  └──────────┘  │  - Ad Selection  │ │
│  ┌──────────┐  │  - Auth          │ │
│  │Middleware│  │  - Metrics       │ │
│  └──────────┘  └────────┬─────────┘ │
│                         │            │
│  ┌─────────────────────↓──────────┐ │
│  │   Repositories (sqlc queries)  │ │
│  └────────────────┬───────────────┘ │
└───────────────────┼──────────────────┘
                    │
                    ↓
         ┌──────────────────┐
         │   PostgreSQL 16  │
         │  - users         │
         │  - campaigns     │
         │  - creatives     │
         │  - placements    │
         │  - impressions   │
         │  - clicks        │
         └──────────────────┘
```

### Component Diagram

```
Backend Components:
┌─────────────────────────────────────────┐
│              HTTP Layer                 │
│  ┌─────────────────────────────────┐   │
│  │         Router (Gin)             │   │
│  └──────────────┬──────────────────┘   │
│                 │                       │
│  ┌──────────────┴──────────────────┐   │
│  │        Middleware               │   │
│  │  - CORS                         │   │
│  │  - Auth (JWT validation)        │   │
│  │  - Logging                      │   │
│  └──────────────┬──────────────────┘   │
│                 │                       │
│  ┌──────────────┴──────────────────┐   │
│  │         Handlers                │   │
│  │  - AuthHandler                  │   │
│  │  - CampaignHandler              │   │
│  │  - PlacementHandler             │   │
│  │  - AdsHandler (Native)          │   │
│  │  - TrackHandler                 │   │
│  └─────────────────────────────────┘   │
└───────────────────┬─────────────────────┘
                    │
┌───────────────────┴─────────────────────┐
│            Domain Layer                 │
│  ┌─────────────────────────────────┐   │
│  │      Services (Business Logic)  │   │
│  │  - AdService (native selection) │   │
│  └──────────────┬──────────────────┘   │
│                 │                       │
│  ┌──────────────┴──────────────────┐   │
│  │   Repositories (sqlc.Queries)   │   │
│  │  - UserRepository               │   │
│  │  - CampaignRepository           │   │
│  │  - CreativeRepository           │   │
│  │  - PlacementRepository          │   │
│  │  - MetricsRepository            │   │
│  └─────────────────────────────────┘   │
└───────────────────┬─────────────────────┘
                    │
┌───────────────────┴─────────────────────┐
│         Infrastructure Layer            │
│  - PostgreSQL Client (pgxpool)          │
│  - Logger (Zap)                         │
│  - Config Loader                        │
└─────────────────────────────────────────┘
```

### Data Flow: Native Ad Serving

```
1. User Visits Publisher Site
   └─> SDK Loaded
       └─> GET /api/public/ads?placementKey=X&format=native-billboard&city=Z
           │
2. Backend: AdsHandler.GetAd()
   └─> Validate placement exists and is active
   └─> Validate placement.format == requested format
   └─> AdService.FindNativeAd(format, filters)
       │
3. AdService.FindNativeAd()
   └─> CampaignRepo.ListActive(filters)
       │ (Filters: status=active, startDate≤now≤endDate, spent<budget)
   └─> CreativeRepo.FindActiveByCampaignsAndFormat(campaignIDs, format)
       │ (Filters: status=active, format matches exactly)
   └─> Random.Select(eligible_creatives)
       │
4. Return Native Ad Response
   └─> {
         "adId": "uuid",
         "creativeId": "uuid",
         "format": "native-billboard",
         "assets": {
           "headline": "...",
           "description": "...",
           "cta_text": "...",
           "click_url": "...",
           "main_image_url": "...",
           "logo_url": "...",
           "brand_name": "..."
         },
         "track": {
           "impression": "/api/public/track/impression",
           "click": "/api/public/redirect?adId=...&creativeId=...&placementId=..."
         }
       }
       │
5. SDK Renders Native Ad
   └─> Display headline, description, CTA button, images
   └─> POST /api/public/track/impression (async, deduplicated)
       │
6. User Clicks Native Ad
   └─> GET /api/public/redirect?adId=...&creativeId=...&placementId=...
   └─> Backend: 
       └─> Record click
       └─> Atomic: UPDATE campaign SET spent = spent + cpc WHERE spent + cpc <= budget_total
       └─> Redirect to assets.click_url
```

---

## User Flows

### Flow 1: Advertiser Onboarding

```
1. Visit Dashboard URL
2. Click "Create Account"
3. Fill form:
   - Email
   - Password
   - Role: "Advertiser"
4. Submit → Account created (user ID: UUID)
5. Redirect to Login
6. Enter credentials → Login success (JWT token)
7. Redirect to Advertiser Dashboard
8. See welcome screen + "Create Campaign" button
```

### Flow 2: Create First Campaign

```
1. Click "Create Campaign"
2. Fill campaign form:
   - Name: "Summer Sale 2026"
   - Budget Total: $1000
   - Budget Daily: $50
   - CPC (Cost Per Click): $0.50
   - Start Date: 2026-06-01
   - End Date: 2026-06-30
   - Target Cities: ["New York", "Boston"]
   - Target Categories: ["retail", "shopping"]
3. Submit → Campaign created (ID: UUID)
4. Redirect to campaign detail page
5. See "Create Native Ad" button
```

### Flow 3: Create Native Creative

```
1. Click "Create Native Ad"
2. Select Format: "native-billboard" (300×250)
3. Fill native assets form:
   - Headline: "Summer Sale - 25% Off!" (max 60 chars)
   - Description: "Limited time offer on all baked goods" (max 120 chars)
   - CTA Text: "Shop Now" (max 20 chars)
   - Click URL: https://mybakery.com/summer-sale
   - Main Image URL: https://cdn.example.com/banner.jpg
   - Logo URL: https://cdn.example.com/logo.png
   - Brand Name: "Sweet Treats Bakery"
4. Preview native ad layout
5. Submit → Creative created (stored as JSONB)
6. Campaign now "active" and serving native ads
```

### Flow 4: Publisher Integration

```
1. Publisher registers/logs in
2. Navigate to "Placements" page
3. Click "Create Placement"
4. Fill form:
   - Website URL: https://mynewssite.com
   - Format: "native-billboard" (must choose ONE)
   - Category: "news"
   - City: "New York"
5. Submit → Placement created (placementKey generated)
6. Modal shows integration code:
   <script src="https://cdn.kridai.com/sdk.js"></script>
   <kridai-ads 
     placement-key="place_abc123"
     placement-format="native-billboard"
     city="NewYork"
     category="news">
   </kridai-ads>
7. Publisher copies code
8. Pastes into website HTML
9. Native ads start appearing immediately
```

### Flow 5: View Analytics

```
Advertiser:
1. Navigate to "Campaigns" tab
2. See campaign list with metrics:
   - Impressions: 12,543
   - Clicks: 89
   - CTR: 0.71%
   - Spent: $44.50 (at $0.50 CPC)
3. Click campaign name → Detail page
4. See daily breakdown chart
5. See native creative performance table
6. Click "Export Data" → Download CSV

Publisher:
1. Navigate to "Analytics" tab
2. See placement list with metrics:
   - Impressions: 45,231
   - Clicks: 312
   - CTR: 0.69%
   - Estimated Revenue: $156
3. Filter by date range
4. See revenue trend chart
```

---

## API Specifications

### Authentication Endpoints

#### POST /api/auth/signup
**Description:** Register new user account

**Request Body:**
```json
{
  "email": "user@example.com",
  "password": "securepass123",
  "role": "advertiser"
}
```

**Response (201 Created):**
```json
{
  "id": "550e8400-e29b-41d4-a716-446655440000",
  "email": "user@example.com",
  "role": "advertiser",
  "createdAt": "2026-01-12T10:00:00Z"
}
```

**Error Responses:**
- 400: Email already exists, Invalid email format, Password too short
- 500: Internal server error

---

#### POST /api/auth/login
**Description:** Authenticate user and receive JWT token

**Request Body:**
```json
{
  "email": "user@example.com",
  "password": "securepass123"
}
```

**Response (200 OK):**
```json
{
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": "550e8400-e29b-41d4-a716-446655440000",
    "email": "user@example.com",
    "role": "advertiser"
  }
}
```

**Error Responses:**
- 401: Invalid credentials
- 500: Internal server error

---

### Campaign Endpoints (Protected: Advertiser)

#### POST /api/advertiser/campaigns
**Description:** Create new campaign

**Headers:**
```
Authorization: Bearer <jwt_token>
```

**Request Body:**
```json
{
  "name": "Summer Sale 2026",
  "budgetTotal": 1000.00,
  "budgetDaily": 50.00,
  "cpc": 0.50,
  "startDate": "2026-06-01T00:00:00Z",
  "endDate": "2026-06-30T23:59:59Z",
  "target": {
    "cities": ["New York", "Boston"],
    "categories": ["retail", "shopping"]
  }
}
```

**Response (201 Created):**
```json
{
  "id": "550e8400-e29b-41d4-a716-446655440001",
  "advertiserId": "550e8400-e29b-41d4-a716-446655440000",
  "name": "Summer Sale 2026",
  "status": "active",
  "budgetTotal": 1000.00,
  "budgetDaily": 50.00,
  "spent": 0.00,
  "cpc": 0.50,
  "startDate": "2026-06-01T00:00:00Z",
  "endDate": "2026-06-30T23:59:59Z",
  "target": {
    "cities": ["New York", "Boston"],
    "categories": ["retail", "shopping"]
  },
  "createdAt": "2026-01-12T10:05:00Z"
}
```

---

#### GET /api/advertiser/campaigns/:id/stats
**Description:** Get detailed statistics for a campaign

**Response (200 OK):**
```json
{
  "impressions": 12543,
  "clicks": 89,
  "ctr": 0.0071
}
```

---

### Native Creative Endpoints (Protected: Advertiser)

#### POST /api/advertiser/creatives
**Description:** Create new native ad creative

**Headers:**
```
Authorization: Bearer <jwt_token>
```

**Request Body:**
```json
{
  "campaignId": "550e8400-e29b-41d4-a716-446655440001",
  "format": "native-billboard",
  "assets": {
    "headline": "Summer Sale - 25% Off!",
    "description": "Limited time offer on all baked goods",
    "cta_text": "Shop Now",
    "click_url": "https://mybakery.com/summer-sale",
    "main_image_url": "https://cdn.example.com/banner.jpg",
    "logo_url": "https://cdn.example.com/logo.png",
    "brand_name": "Sweet Treats Bakery"
  }
}
```

**Response (201 Created):**
```json
{
  "id": "550e8400-e29b-41d4-a716-446655440002",
  "campaignId": "550e8400-e29b-41d4-a716-446655440001",
  "format": "native-billboard",
  "assets": {
    "headline": "Summer Sale - 25% Off!",
    "description": "Limited time offer on all baked goods",
    "cta_text": "Shop Now",
    "click_url": "https://mybakery.com/summer-sale",
    "main_image_url": "https://cdn.example.com/banner.jpg",
    "logo_url": "https://cdn.example.com/logo.png",
    "brand_name": "Sweet Treats Bakery"
  },
  "status": "active",
  "createdAt": "2026-01-12T10:10:00Z"
}
```

**Validation Errors (400):**
- `headline` required, max 60 characters
- `cta_text` required, max 20 characters
- `click_url` required, must be valid URL
- `description` optional, max 120 characters
- `format` must be "native-banner" or "native-billboard"

---

#### GET /api/advertiser/campaigns/:id/creatives
**Description:** List all creatives for a campaign

**Response (200 OK):**
```json
[
  {
    "id": "550e8400-e29b-41d4-a716-446655440002",
    "campaignId": "550e8400-e29b-41d4-a716-446655440001",
    "format": "native-billboard",
    "assets": { ... },
    "status": "active",
    "createdAt": "2026-01-12T10:10:00Z"
  }
]
```

---

### Placement Endpoints (Protected: Publisher)

#### POST /api/publisher/placements
**Description:** Create new ad placement

**Headers:**
```
Authorization: Bearer <jwt_token>
```

**Request Body:**
```json
{
  "placementKey": "homepage-sidebar",
  "websiteUrl": "https://mynewssite.com",
  "format": "native-billboard",
  "category": "news",
  "city": "New York"
}
```

**Response (201 Created):**
```json
{
  "id": "550e8400-e29b-41d4-a716-446655440003",
  "publisherId": "550e8400-e29b-41d4-a716-446655440004",
  "placementKey": "homepage-sidebar",
  "websiteUrl": "https://mynewssite.com",
  "format": "native-billboard",
  "category": "news",
  "city": "New York",
  "status": "active",
  "createdAt": "2026-01-12T10:15:00Z"
}
```

---

#### GET /api/publisher/formats
**Description:** Get supported native ad formats

**Response (200 OK):**
```json
["native-banner", "native-billboard"]
```

---

### Public Native Ad Serving Endpoints

#### GET /api/public/ads
**Description:** Fetch native ad for placement (called by SDK)

**Query Parameters:**
- `placementKey` (required): Unique placement identifier
- `format` (required): Native ad format ("native-banner" or "native-billboard")
- `city` (optional): Targeting city
- `category` (optional): Targeting category

**Example Request:**
```
GET /api/public/ads?placementKey=homepage-sidebar&format=native-billboard&city=NewYork&category=news
```

**Response (200 OK):**
```json
{
  "adId": "550e8400-e29b-41d4-a716-446655440001",
  "creativeId": "550e8400-e29b-41d4-a716-446655440002",
  "format": "native-billboard",
  "assets": {
    "headline": "Summer Sale - 25% Off!",
    "description": "Limited time offer on all baked goods",
    "cta_text": "Shop Now",
    "click_url": "https://mybakery.com/summer-sale",
    "main_image_url": "https://cdn.example.com/banner.jpg",
    "logo_url": "https://cdn.example.com/logo.png",
    "brand_name": "Sweet Treats Bakery"
  },
  "track": {
    "impression": "/api/public/track/impression",
    "click": "/api/public/redirect?adId=550e8400-e29b-41d4-a716-446655440001&creativeId=550e8400-e29b-41d4-a716-446655440002&placementId=550e8400-e29b-41d4-a716-446655440003"
  }
}
```

**Error Responses:**
- 400: Missing required parameters, format mismatch
- 204: No native ads available for placement
- 404: Placement not found or inactive

---

#### POST /api/public/track/impression
**Description:** Track native ad impression (called by SDK, deduplicated)

**Request Body:**
```json
{
  "adId": "550e8400-e29b-41d4-a716-446655440001",
  "creativeId": "550e8400-e29b-41d4-a716-446655440002",
  "placementKey": "homepage-sidebar"
}
```

**Response (204 No Content)**

Note: Duplicate impressions within 1 second are automatically ignored via `dedupe_key`.

---

#### GET /api/public/redirect
**Description:** Track click, update budget atomically, and redirect to advertiser URL

**Query Parameters:**
- `adId` (required): Campaign/Ad ID (UUID)
- `creativeId` (required): Creative ID (UUID)
- `placementId` (required): Placement ID (UUID)

**Example Request:**
```
GET /api/public/redirect?adId=550e8400-e29b-41d4-a716-446655440001&creativeId=550e8400-e29b-41d4-a716-446655440002&placementId=550e8400-e29b-41d4-a716-446655440003
```

**Response (302 Found):**
```
Location: https://mybakery.com/summer-sale
```

**Error Responses:**
- 400: Invalid UUIDs
- 403: Campaign budget exhausted
- 404: Creative not found
- 500: Failed to track click

---

## Data Models

### User Model

```go
type User struct {
    ID           uuid.UUID `json:"id"`
    Email        string    `json:"email"`
    PasswordHash string    `json:"-"`
    Role         string    `json:"role"` // advertiser, publisher, admin
    CreatedAt    time.Time `json:"createdAt"`
}
```

**PostgreSQL Table:**
```sql
CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    email TEXT UNIQUE NOT NULL,
    password_hash TEXT NOT NULL,
    role TEXT NOT NULL CHECK (role IN ('admin', 'advertiser', 'publisher')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
```

---

### Campaign Model

```go
type Campaign struct {
    ID           uuid.UUID `json:"id"`
    AdvertiserID uuid.UUID `json:"advertiserId"`
    Name         string    `json:"name"`
    Status       string    `json:"status"` // active, paused, completed
    Target       Targeting `json:"target"`
    BudgetTotal  float64   `json:"budgetTotal"`
    BudgetDaily  float64   `json:"budgetDaily"`
    Spent        float64   `json:"spent"`
    CPC          float64   `json:"cpc"`
    StartDate    time.Time `json:"startDate"`
    EndDate      time.Time `json:"endDate"`
    CreatedAt    time.Time `json:"createdAt"`
}

type Targeting struct {
    Cities     []string `json:"cities"`
    Categories []string `json:"categories"`
}
```

**PostgreSQL Table:**
```sql
CREATE TABLE campaigns (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    advertiser_id UUID NOT NULL REFERENCES users(id),
    name TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'active',
    budget_total DECIMAL(12,2) NOT NULL,
    budget_daily DECIMAL(12,2) NOT NULL,
    spent DECIMAL(12,2) NOT NULL DEFAULT 0,
    cpc DECIMAL(10,4) NOT NULL,
    start_date TIMESTAMPTZ NOT NULL,
    end_date TIMESTAMPTZ NOT NULL,
    targeting JSONB,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
```

---

### Creative Model (Native Ads)

```go
type Creative struct {
    ID           uuid.UUID    `json:"id"`
    CampaignID   uuid.UUID    `json:"campaignId"`
    Format       string       `json:"format"` // native-banner, native-billboard
    NativeAssets NativeAssets `json:"assets"`
    Status       string       `json:"status"` // active, paused
    CreatedAt    time.Time    `json:"createdAt"`
}

type NativeAssets struct {
    Headline     string `json:"headline"`       // Required, max 60 chars
    CTAText      string `json:"cta_text"`       // Required, max 20 chars
    ClickURL     string `json:"click_url"`      // Required, valid URL
    Description  string `json:"description"`    // Optional, max 120 chars
    MainImageURL string `json:"main_image_url"` // Optional
    LogoURL      string `json:"logo_url"`       // Optional
    BrandName    string `json:"brand_name"`     // Optional
}
```

**PostgreSQL Table:**
```sql
CREATE TABLE creatives (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    campaign_id UUID NOT NULL REFERENCES campaigns(id),
    format TEXT NOT NULL CHECK (format IN ('native-banner', 'native-billboard')),
    native_assets JSONB NOT NULL,
    status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'paused')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
```

---

### Placement Model

```go
type Placement struct {
    ID           uuid.UUID `json:"id"`
    PublisherID  uuid.UUID `json:"publisherId"`
    PlacementKey string    `json:"placementKey"`
    WebsiteURL   string    `json:"websiteUrl"`
    Format       string    `json:"format"` // native-banner OR native-billboard (one only)
    Category     string    `json:"category"`
    City         string    `json:"city"`
    Status       string    `json:"status"` // active, paused
    CreatedAt    time.Time `json:"createdAt"`
}
```

**PostgreSQL Table:**
```sql
CREATE TABLE placements (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    publisher_id UUID NOT NULL REFERENCES users(id),
    placement_key TEXT UNIQUE NOT NULL,
    website_url TEXT NOT NULL,
    format TEXT NOT NULL CHECK (format IN ('native-banner', 'native-billboard')),
    category TEXT,
    city TEXT,
    status TEXT NOT NULL DEFAULT 'active',
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
```

---

### Impression Model (with Deduplication)

```go
type Impression struct {
    ID           uuid.UUID `json:"id"`
    AdID         uuid.UUID `json:"adId"`
    CampaignID   uuid.UUID `json:"campaignId"`
    CreativeID   uuid.UUID `json:"creativeId"`
    PublisherID  uuid.UUID `json:"publisherId"`
    PlacementID  uuid.UUID `json:"placementId"`
    PlacementKey string    `json:"placementKey"`
    CreatedAt    time.Time `json:"createdAt"`
    DedupeKey    string    `json:"dedupeKey"` // sha256(ad:creative:placement:timestamp_floor)
}
```

**PostgreSQL Table:**
```sql
CREATE TABLE impressions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    ad_id UUID NOT NULL,
    campaign_id UUID NOT NULL REFERENCES campaigns(id),
    creative_id UUID NOT NULL REFERENCES creatives(id),
    publisher_id UUID REFERENCES users(id),
    placement_id UUID REFERENCES placements(id),
    placement_key TEXT NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    dedupe_key TEXT UNIQUE NOT NULL
);
```

**Deduplication Logic:**
```go
func generateDedupeKey(imp *Impression) string {
    key := fmt.Sprintf("%s:%s:%s:%d",
        imp.AdID.String(),
        imp.CreativeID.String(),
        imp.PlacementID.String(),
        imp.CreatedAt.Unix()/1, // Floor to 1 second
    )
    hash := sha256.Sum256([]byte(key))
    return hex.EncodeToString(hash[:])
}
// Insert with ON CONFLICT DO NOTHING
```

---

### Click Model

```go
type Click struct {
    ID          uuid.UUID `json:"id"`
    AdID        uuid.UUID `json:"adId"`
    CampaignID  uuid.UUID `json:"campaignId"`
    CreativeID  uuid.UUID `json:"creativeId"`
    PublisherID uuid.UUID `json:"publisherId"`
    PlacementID uuid.UUID `json:"placementId"`
    CreatedAt   time.Time `json:"createdAt"`
}
```

**PostgreSQL Table:**
```sql
CREATE TABLE clicks (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    ad_id UUID NOT NULL,
    campaign_id UUID NOT NULL REFERENCES campaigns(id),
    creative_id UUID NOT NULL REFERENCES creatives(id),
    publisher_id UUID REFERENCES users(id),
    placement_id UUID REFERENCES placements(id),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
```

**Atomic Budget Update (on click):**
```sql
-- In a transaction:
-- 1. Insert click
INSERT INTO clicks (ad_id, campaign_id, creative_id, publisher_id, placement_id) 
VALUES ($1, $2, $3, $4, $5);

-- 2. Atomic spend update (only if budget allows)
UPDATE campaigns 
SET spent = spent + $1 
WHERE id = $2 AND spent + $1 <= budget_total
RETURNING id;
-- If no rows returned, budget exhausted
```

---

## Security & Privacy

### Authentication Flow

```
1. User Registration
   └─> Password hashed with bcrypt (cost=12)
   └─> Stored in PostgreSQL users table

2. User Login
   └─> Password verification (bcrypt.Compare)
   └─> Generate JWT token:
       {
         "sub": "<userId UUID>",
         "role": "<advertiser|publisher|admin>",
         "exp": <timestamp + 24 hours>
       }
   └─> Signed with HMAC-SHA256 using JWT_SECRET

3. Protected API Request
   └─> Extract token from Authorization header
   └─> Verify signature and expiration
   └─> Extract userId (UUID) and role from claims
   └─> Attach to request context
   └─> Handler checks role authorization
```

### Authorization Matrix

| Endpoint                        | Advertiser | Publisher | Admin | Public |
|---------------------------------|------------|-----------|-------|--------|
| POST /api/auth/signup           | ✓          | ✓         | ✓     | ✓      |
| POST /api/auth/login            | ✓          | ✓         | ✓     | ✓      |
| POST /api/advertiser/campaigns  | ✓          | ✗         | ✓     | ✗      |
| GET /api/advertiser/campaigns   | ✓          | ✗         | ✓     | ✗      |
| POST /api/advertiser/creatives  | ✓          | ✗         | ✓     | ✗      |
| POST /api/publisher/placements  | ✗          | ✓         | ✓     | ✗      |
| GET /api/publisher/placements   | ✗          | ✓         | ✓     | ✗      |
| GET /api/publisher/formats      | ✗          | ✓         | ✓     | ✗      |
| GET /api/admin/summary          | ✗          | ✗         | ✓     | ✗      |
| GET /api/public/ads             | ✓          | ✓         | ✓     | ✓      |
| POST /api/public/track/*        | ✓          | ✓         | ✓     | ✓      |

### Data Privacy

#### Personal Information Collection
- **Minimal data:** Only email and password hash stored
- **No tracking cookies:** SDK uses no third-party cookies
- **No PII in metrics:** Impression/click tracking doesn't store user IP or fingerprints
- **GDPR compliance ready:** User data deletion endpoints (future)

#### Ad Targeting Privacy
- **No behavioral tracking:** Targeting based only on context (placement category, city)
- **No cross-site tracking:** Each placement isolated
- **Publisher controls:** Publishers specify targeting, not inferred

### Security Best Practices

#### Input Validation
```go
// Native assets validation
func (na NativeAssets) Validate() error {
    if na.Headline == "" || len(na.Headline) > 60 {
        return fmt.Errorf("headline required, max 60 chars")
    }
    if na.CTAText == "" || len(na.CTAText) > 20 {
        return fmt.Errorf("cta_text required, max 20 chars")
    }
    if _, err := url.ParseRequestURI(na.ClickURL); err != nil {
        return fmt.Errorf("click_url must be valid URL")
    }
    if na.Description != "" && len(na.Description) > 120 {
        return fmt.Errorf("description max 120 chars")
    }
    return nil
}
```

#### SQL Injection Prevention
- **sqlc** generates type-safe, parameterized queries
- No string concatenation in SQL
- All queries use prepared statements

#### XSS Prevention
- React automatically escapes output
- SDK uses Shadow DOM (isolated from host page)
- API returns JSON (Content-Type: application/json)

#### CORS Configuration
```go
// Production CORS settings
config := cors.DefaultConfig()
config.AllowOrigins = []string{
    "https://dashboard.kridai.com",
    "https://*.publishersite.com",
}
config.AllowMethods = []string{"GET", "POST", "PUT", "DELETE"}
config.AllowHeaders = []string{"Authorization", "Content-Type"}
config.AllowCredentials = false
```

---

## Success Metrics

### Key Performance Indicators (KPIs)

#### Business Metrics

| Metric | Target | Measurement |
|--------|--------|-------------|
| Active Advertisers | 50 (6 months) | Users with role=advertiser AND ≥1 active campaign |
| Active Publishers | 100 (6 months) | Users with role=publisher AND ≥1 active placement |
| Monthly Impressions | 1M (6 months) | Sum of impressions per month |
| Platform Revenue | $10K/month (12 months) | Sum of campaign spend × platform fee |
| Advertiser Retention | > 80% | % with campaigns in consecutive months |
| Publisher Retention | > 85% | % with active placements after 3 months |

#### Technical Metrics

| Metric | Target | Measurement |
|--------|--------|-------------|
| Ad Serving Latency (P95) | < 100ms | Response time from /api/public/ads |
| Ad Serving Latency (P99) | < 200ms | Response time from /api/public/ads |
| System Uptime | 99.9% | Monthly uptime percentage |
| Error Rate | < 0.1% | 5xx errors / total requests |
| SDK Load Time | < 50ms | Browser performance.measure() |
| Database Query Time | < 50ms (P95) | PostgreSQL query stats |

#### User Experience Metrics

| Metric | Target | Measurement |
|--------|--------|-------------|
| Average CTR | > 0.8% | Platform-wide clicks / impressions (higher for native) |
| SDK Integration Time | < 5 minutes | User testing with publishers |
| Campaign Creation Time | < 2 minutes | Time from "Create" to first ad served |
| Dashboard Load Time (FCP) | < 2 seconds | Lighthouse metric |

---

## Future Enhancements

### Phase 2 (3-6 months)

#### Enhanced Targeting
- Time-based targeting: Schedule campaigns for specific hours/days
- Device targeting: Mobile vs. desktop
- Geolocation radius: Target within X miles of coordinates

#### Advanced Analytics
- Conversion tracking: Pixel-based post-click conversions
- A/B testing: Automatic creative optimization
- Daily trend charts with Chart.js

#### Payment Integration
- Stripe integration for advertiser payments
- Publisher payouts: Automated monthly payments

### Phase 3 (6-12 months)

#### Additional Native Ad Formats
- `native-content` (in-feed native ads)
- `native-video` (video with native overlay)
- Custom native templates

#### Machine Learning
- Predictive CTR: Rank creatives by predicted performance
- Fraud detection: ML-based click fraud identification

#### Enterprise Features
- Multi-user accounts with team roles
- API access with keys
- Webhooks for events
- SSO integration

### Phase 4 (12+ months)

#### Mobile SDKs
- iOS SDK: Native Swift library
- Android SDK: Native Kotlin library
- React Native SDK: Cross-platform

#### Global Expansion
- Multi-currency support
- Localization: Multi-language dashboard
- Regional compliance: GDPR, CCPA

---

## Release Plan

### v1.0.0 - MVP (Current - Completed)

**Status:** ✅ Complete

**Features:**
- User authentication (signup, login, JWT)
- Role-based access control (RBAC)
- Campaign management (create, list, stats)
- **Native ad creatives only** (no banner images)
- Placement management with single format
- Native ad serving with format matching
- Impression tracking with deduplication
- Click tracking with atomic CPC budget updates
- Web SDK (Web Components)
- Dashboard UI (React)

**Technical Stack:**
- PostgreSQL 16 with pgx driver
- sqlc for type-safe queries
- golang-migrate for schema migrations
- UUID for all identifiers
- JSONB for native assets and targeting

---

### v1.1.0 - Polish & Performance (Q1 2026)

**Goals:** Improve performance, add missing features

**Features:**
- [ ] Campaign pause/resume
- [ ] Creative pause/resume
- [ ] Placement pause/resume
- [ ] Budget alerts (email notifications)
- [ ] Daily budget enforcement
- [ ] Enhanced error messages
- [ ] Native ad preview tool

**Technical Improvements:**
- [ ] PostgreSQL query optimization
- [ ] Response caching (Redis)
- [ ] Rate limiting middleware
- [ ] Unit tests (>70% coverage)
- [ ] Integration tests

---

### v1.2.0 - Analytics & Insights (Q2 2026)

**Goals:** Advanced analytics and reporting

**Features:**
- [ ] Date range filters (7d, 30d, custom)
- [ ] Export data (CSV, JSON)
- [ ] Native creative A/B testing
- [ ] Campaign duplication
- [ ] Admin dashboard (platform-wide stats)
- [ ] User management (admin can suspend users)

---

### v2.0.0 - Monetization (Q3 2026)

**Goals:** Enable revenue model

**Features:**
- [ ] Stripe integration for advertiser payments
- [ ] Publisher payouts
- [ ] Pricing tiers
- [ ] Invoicing system

---

## Appendix

### Glossary

- **Advertiser:** User who creates ad campaigns to promote products/services
- **Publisher:** User who displays ads on their website to earn revenue
- **Campaign:** Advertiser's advertising effort with budget, CPC, and duration
- **Creative:** Native ad asset with headline, description, CTA, images
- **Native Ad:** Ad format that matches the form and function of the platform
- **Native Assets:** Structured JSONB data for native ad content
- **Placement:** Publisher's ad slot on their website (single native format)
- **Impression:** Single display of a native ad to a user
- **Click:** User interaction with a native ad (clicking CTA)
- **CTR (Click-Through Rate):** Clicks divided by impressions
- **CPC (Cost Per Click):** Advertiser cost for each click
- **Dedupe Key:** Hash used to prevent duplicate impressions within 1 second
- **SDK:** Software Development Kit for integrating native ads
- **JWT:** JSON Web Token for authentication
- **UUID:** Universally Unique Identifier (PostgreSQL native)
- **JSONB:** PostgreSQL binary JSON for native assets/targeting
- **sqlc:** Go code generator for type-safe SQL queries
- **pgx:** PostgreSQL driver for Go

### Supported Native Ad Formats

| Format | Container Size | Use Case |
|--------|---------------|----------|
| `native-billboard` | 300×250 | Sidebar, in-content, featured |
| `native-banner` | 320×50 | Mobile header, footer, sticky |

> **Important:** Image-only banner formats are NOT supported. All ads include structured native assets.

### Native Asset Specifications

| Field | Required | Max Length | Description |
|-------|----------|------------|-------------|
| `headline` | ✓ | 60 chars | Main ad title |
| `cta_text` | ✓ | 20 chars | Call-to-action button text |
| `click_url` | ✓ | Valid URL | Landing page URL |
| `description` | ✗ | 120 chars | Supporting text |
| `main_image_url` | ✗ | Valid URL | Primary ad image |
| `logo_url` | ✗ | Valid URL | Brand logo |
| `brand_name` | ✗ | - | Advertiser brand name |

### Example Use Cases

#### Use Case 1: Local Bakery Chain
**Scenario:** "Sweet Treats" has 5 locations in New York and wants to promote a summer sale with native ads.

**Native Creative:**
```json
{
  "headline": "Summer Sale - 25% Off All Pastries!",
  "description": "Visit any Sweet Treats location for fresh, artisan baked goods",
  "cta_text": "Find Location",
  "click_url": "https://sweettreatsbakery.com/locations",
  "main_image_url": "https://cdn.sweettreatsbakery.com/summer-sale.jpg",
  "logo_url": "https://cdn.sweettreatsbakery.com/logo.png",
  "brand_name": "Sweet Treats Bakery"
}
```

**Outcome:** 15,000 impressions, 180 clicks (1.2% CTR - higher than banners), $90 spent at $0.50 CPC

---

#### Use Case 2: Local News Publisher
**Scenario:** "Brooklyn Daily" wants to monetize their website with non-intrusive native ads.

**Placement Setup:**
- Format: `native-billboard` (sidebar)
- Category: news
- City: New York

**Integration Code:**
```html
<script src="https://cdn.kridai.com/sdk.js"></script>
<kridai-ads 
  placement-key="brooklyn-daily-sidebar"
  placement-format="native-billboard"
  city="NewYork"
  category="news">
</kridai-ads>
```

**Outcome:** 50,000 impressions/month, better UX than banners, $200-400 revenue

---

### Development Resources

**Backend (Go):**
- [Gin Documentation](https://gin-gonic.com/docs/)
- [pgx PostgreSQL Driver](https://github.com/jackc/pgx)
- [sqlc Documentation](https://docs.sqlc.dev/)
- [golang-migrate](https://github.com/golang-migrate/migrate)
- [JWT Go](https://github.com/golang-jwt/jwt)

**Frontend (React):**
- [React Documentation](https://react.dev/)
- [React Router](https://reactrouter.com/)
- [Tailwind CSS](https://tailwindcss.com/)

**SDK (Web Components):**
- [MDN Web Components](https://developer.mozilla.org/en-US/docs/Web/Web_Components)
- [Custom Elements](https://developer.mozilla.org/en-US/docs/Web/Web_Components/Using_custom_elements)

**Database:**
- [PostgreSQL Documentation](https://www.postgresql.org/docs/)
- [PostgreSQL JSONB](https://www.postgresql.org/docs/current/datatype-json.html)
- [PostgreSQL Indexes](https://www.postgresql.org/docs/current/indexes.html)

---

### Contact & Support

**Project Repository:** [Internal GitLab/GitHub]  
**Documentation:** This PRD + README files + /docs folder  
**Issue Tracking:** [Jira/GitHub Issues]  
**Team Chat:** [Slack/Discord]

---

**Document Version History:**

| Version | Date       | Author | Changes                                   |
|---------|------------|--------|-------------------------------------------|
| 1.0     | 2026-01-12 | KridAI | Initial PRD creation                      |
| 2.0     | 2026-01-13 | KridAI | PostgreSQL migration, Native Ads v1 only  |

---

*End of Product Requirements Document*
