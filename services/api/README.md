# KridAI Ads Backend API

A high-performance Go backend for the KridAI Local Ads platform, supporting **IAB-style Native Ads v1**.

## Native Ad Formats (v1)

| Format | Container Size | Description |
|--------|---------------|-------------|
| `native-banner` | 320×50 | Small inline native ad |
| `native-billboard` | 300×250 | Medium rectangle native ad |

> **Note**: Only native ads are supported in v1. Image banners and custom formats are out of scope.

## Tech Stack

- **Language**: Go 1.21+
- **Web Framework**: Gin
- **Database**: PostgreSQL 16+
- **DB Driver**: pgx v5
- **Query Builder**: sqlc (type-safe SQL)
- **Migrations**: golang-migrate
- **Auth**: JWT (HS256, 24h expiry) + bcrypt (cost=12)

## Authentication

| Setting | Value |
|---------|-------|
| Algorithm | HS256 |
| Token Expiry | 24 hours |
| Password Hash | bcrypt (cost=12) |

### User Roles (RBAC)

| Role | Access |
|------|--------|
| `admin` | All routes (advertiser + publisher + admin) |
| `advertiser` | `/api/advertiser/*` only |
| `publisher` | `/api/publisher/*` only |

## Quick Start

### Prerequisites

- Go 1.21+
- Docker & Docker Compose
- Make

### Install Development Tools

```bash
make install-tools
```

### Setup & Run

```bash
# Start PostgreSQL and run migrations
make setup

# Create .env file
cp .env.example .env
# Edit .env with your JWT_SECRET

# Start the server
make run
```

The API will be available at `http://localhost:8080`

### Verify Installation

```bash
curl http://localhost:8080/health
# {"db":"connected","status":"ok"}
```

## API Endpoints

### Authentication
- `POST /api/auth/signup` - Register user
- `POST /api/auth/login` - Login and get JWT

### Advertiser (requires `advertiser` role)
- `POST /api/advertiser/campaigns` - Create campaign
- `GET /api/advertiser/campaigns` - List campaigns
- `POST /api/advertiser/creatives` - Create native creative
- `GET /api/advertiser/campaigns/:id/creatives` - List creatives
- `GET /api/advertiser/campaigns/:id/stats` - Get campaign stats

### Publisher (requires `publisher` role)
- `POST /api/publisher/placements` - Create placement
- `GET /api/publisher/placements` - List placements
- `GET /api/publisher/formats` - List supported formats

### Public (no auth)
- `GET /api/public/ads` - Get native ad
- `GET /api/public/redirect` - Handle click redirect
- `POST /api/public/track/impression` - Track impression

## Native Ad API

### Request Ad
```bash
GET /api/public/ads?placementKey=my-placement&format=native-billboard
```

### Response
```json
{
  "adId": "uuid",
  "creativeId": "uuid",
  "format": "native-billboard",
  "assets": {
    "headline": "Flat 20% Off",
    "description": "Limited time summer offer",
    "cta_text": "Shop Now",
    "main_image_url": "https://cdn.example.com/image.jpg",
    "logo_url": "https://cdn.example.com/logo.png",
    "brand_name": "Sweet Treats",
    "click_url": "https://advertiser-site.com"
  },
  "track": {
    "impression": "/api/public/track/impression",
    "click": "/api/public/redirect?adId=...&creativeId=..."
  }
}
```

## Native Assets Schema

| Field | Type | Required | Max Length |
|-------|------|----------|------------|
| `headline` | string | ✅ | 60 |
| `cta_text` | string | ✅ | 20 |
| `click_url` | url | ✅ | - |
| `description` | string | ❌ | 120 |
| `main_image_url` | url | ❌ | - |
| `logo_url` | url | ❌ | - |
| `brand_name` | string | ❌ | - |

## Create Native Creative

```bash
curl -X POST http://localhost:8080/api/advertiser/creatives \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "campaignId": "uuid",
    "format": "native-billboard",
    "assets": {
      "headline": "Summer Sale - 20% Off",
      "description": "Shop our summer collection now",
      "cta_text": "Shop Now",
      "main_image_url": "https://cdn.example.com/banner.jpg",
      "logo_url": "https://cdn.example.com/logo.png",
      "brand_name": "My Brand",
      "click_url": "https://mysite.com/summer-sale"
    }
  }'
```

## Create Placement

```bash
curl -X POST http://localhost:8080/api/publisher/placements \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Homepage Billboard",
    "placementKey": "home-billboard-1",
    "format": "native-billboard",
    "websiteUrl": "https://mysite.com",
    "category": "technology",
    "city": "mumbai"
  }'
```

## Make Commands

### Database
| Command | Description |
|---------|-------------|
| `make db-up` | Start PostgreSQL |
| `make db-down` | Stop PostgreSQL |
| `make db-reset` | Reset database |
| `make db-shell` | Open psql shell |

### Migrations
| Command | Description |
|---------|-------------|
| `make migrate-up` | Apply all migrations |
| `make migrate-down` | Rollback all migrations |
| `make migrate-create NAME=xxx` | Create new migration |

### Development
| Command | Description |
|---------|-------------|
| `make run` | Run server |
| `make run-dev` | Run with hot reload |
| `make test` | Run tests |
| `make lint` | Run linter |

## Database Schema

### Tables
- `users` - User accounts (admin, advertiser, publisher)
- `campaigns` - Advertiser campaigns with budgets and targeting
- `creatives` - Native ad creatives with JSONB assets
- `placements` - Publisher inventory (single format per placement)
- `impressions` - Impression events with deduplication
- `clicks` - Click events

### Native Ad Features
- **JSONB native_assets** - Structured native ad content
- **Format validation** - Only `native-banner` and `native-billboard`
- **Impression deduplication** - < 1 second window via unique `dedupe_key`
- **Atomic CPC billing** - Click + spend update in single transaction

## Architecture

```
cmd/
  server/
    main.go          # Entry point
internal/
  config/            # Configuration
  domain/
    ads/             # Native ad selection service
    campaigns/       # Campaign model + repository
    creatives/       # Native creative model + repository
    metrics/         # Impressions & clicks
    placements/      # Placement model + repository
    users/           # User model + repository
  http/
    handlers/        # HTTP handlers
    middleware/      # Auth, CORS
    router.go        # Route setup
  infra/
    logger/          # Zap logger
    postgres/        # pgxpool client
migrations/          # SQL migrations
```

## Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| `DATABASE_URL` | PostgreSQL connection | `postgres://kridai:kridai_secret@localhost:5432/kridai_ads?sslmode=disable` |
| `JWT_SECRET` | JWT signing secret | **Required** |
| `PORT` | Server port | `8080` |
