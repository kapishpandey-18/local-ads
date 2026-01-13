# KridAI Local Ads Platform

A self-hosted, full-stack **Native Advertising Platform** connecting local advertisers with website publishers. Built as a PNPM monorepo with a Go backend and React dashboards.

## ✨ Key Features

- **Native Ads Only** - IAB-style native ad formats (no banner images)
- **Multi-tenant Platform** - Admin, Advertiser, Publisher roles
- **Real-time Ad Selection** - Geo and category targeting
- **CPC Billing** - Atomic click tracking with budget management
- **Embeddable SDK** - Web Component for easy publisher integration
- **PostgreSQL Powered** - Type-safe queries with sqlc

## 🏗️ Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                        Frontend (React)                         │
│  ┌─────────────┐  ┌─────────────────┐  ┌─────────────────────┐ │
│  │    Admin    │  │   Advertiser    │  │     Publisher       │ │
│  │  Dashboard  │  │    Dashboard    │  │     Dashboard       │ │
│  │  (5173)     │  │    (5174)       │  │     (5175)          │ │
│  └─────────────┘  └─────────────────┘  └─────────────────────┘ │
└───────────────────────────┬─────────────────────────────────────┘
                            │ REST API (JWT Auth)
                            ▼
┌─────────────────────────────────────────────────────────────────┐
│                    Backend (Go + Gin)                           │
│                      Port 8080                                  │
│  ┌─────────────────────────────────────────────────────────┐   │
│  │  Auth │ Campaigns │ Creatives │ Placements │ Ad Serving │   │
│  └─────────────────────────────────────────────────────────┘   │
└───────────────────────────┬─────────────────────────────────────┘
                            │
                            ▼
┌─────────────────────────────────────────────────────────────────┐
│                    PostgreSQL 16+                               │
│  users │ campaigns │ creatives │ placements │ impressions │     │
└─────────────────────────────────────────────────────────────────┘
```

## 📁 Project Structure

```
local-ads/
├── apps/
│   ├── admin-dashboard/       # Admin console (port 5173)
│   ├── advertiser-dashboard/  # Campaign management (port 5174)
│   └── publisher-dashboard/   # Placement management (port 5175)
├── packages/
│   ├── config/                # Shared Tailwind, TSConfig
│   ├── ui/                    # Shared React components
│   └── sdk/                   # KridAI Ads Web Component
├── services/
│   └── api/                   # Go backend (port 8080)
│       ├── cmd/server/        # Entry point
│       ├── internal/          # Domain logic
│       ├── migrations/        # PostgreSQL migrations
│       └── Makefile           # Dev commands
└── docs/                      # Documentation
```

## 🚀 Quick Start

### Prerequisites

- **Node.js** 18+ and **pnpm** 8+
- **Go** 1.21+
- **Docker** (for PostgreSQL)
- **sqlc** and **golang-migrate** CLI tools

### 1. Clone and Install

```bash
git clone <repository>
cd local-ads
pnpm install
```

### 2. Start Backend

```bash
cd services/api

# Full setup (starts PostgreSQL, runs migrations)
make setup

# Start API server
JWT_SECRET=your-secret-key make run
```

### 3. Start Frontend Dashboards

```bash
# From root directory
pnpm dev              # All dashboards
# OR individually:
pnpm dev:admin        # http://localhost:5173
pnpm dev:advertiser   # http://localhost:5174
pnpm dev:publisher    # http://localhost:5175
```

### 4. Create Test Users

```bash
# Signup an advertiser
curl -X POST http://localhost:8080/api/auth/signup \
  -H "Content-Type: application/json" \
  -d '{"email":"advertiser@test.com","password":"test123","role":"advertiser"}'

# Login
curl -X POST http://localhost:8080/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"advertiser@test.com","password":"test123"}'
```

## 🔐 Authentication

### JWT-Based Auth (PRD Compliant)

| Setting | Value |
|---------|-------|
| Algorithm | HS256 |
| Expiry | 24 hours |
| Password Hash | bcrypt (cost=12) |

### User Roles (RBAC)

| Role | Access |
|------|--------|
| `admin` | All routes (advertiser + publisher + admin) |
| `advertiser` | `/api/advertiser/*` |
| `publisher` | `/api/publisher/*` |

### API Endpoints

```bash
# Public (no auth)
POST /api/auth/signup     # Create account
POST /api/auth/login      # Get JWT token
GET  /api/public/ads      # Fetch native ad (SDK)
POST /api/public/track/*  # Track impressions/clicks

# Protected (requires JWT)
GET  /api/advertiser/campaigns        # List campaigns
POST /api/advertiser/campaigns        # Create campaign
POST /api/advertiser/creatives        # Create native creative
GET  /api/publisher/placements        # List placements
POST /api/publisher/placements        # Create placement
GET  /api/admin/summary               # Platform stats (admin only)
```

## 📦 Native Ad Formats

Only IAB-style native ads are supported (no banner images):

| Format | Size | Use Case |
|--------|------|----------|
| `native-billboard` | 300×250 | Sidebar, in-content |
| `native-banner` | 320×50 | Mobile header/footer |

### Native Asset Schema

```json
{
  "headline": "Summer Sale - 25% Off!",      // Required, max 60 chars
  "cta_text": "Shop Now",                     // Required, max 20 chars
  "click_url": "https://example.com",         // Required
  "description": "Limited time offer",        // Optional, max 120 chars
  "main_image_url": "https://cdn.../img.jpg", // Optional
  "logo_url": "https://cdn.../logo.png",      // Optional
  "brand_name": "My Brand"                    // Optional
}
```

## 🎨 SDK Integration

Publishers embed native ads using the Web Component:

```html
<script src="https://cdn.kridaiads.com/kridai-ads.js"></script>
<kridai-ads 
  placement-key="homepage-sidebar"
  placement-format="native-billboard"
  city="NewYork"
  category="tech">
</kridai-ads>
```

## 📝 Development Commands

### Root Level (Frontend)

```bash
pnpm dev              # Run all dashboards
pnpm build            # Build all apps + SDK
pnpm lint             # Lint all packages
pnpm typecheck        # Type check all packages
```

### Backend (services/api)

```bash
make setup            # Full setup (db + migrations)
make run              # Start API server
make db-up            # Start PostgreSQL container
make migrate-up       # Apply migrations
make sqlc-gen         # Generate Go code from SQL
make test             # Run tests
```

## 📚 Documentation

| Document | Description |
|----------|-------------|
| [Setup Guide](./docs/SETUP.md) | Complete setup instructions |
| [Auth Flow](./docs/AUTH_FLOW.md) | JWT + RBAC documentation |
| [PRD](./docs/PRD.md) | Product Requirements Document |
| [PostgreSQL Setup](./docs/POSTGRESQL_SETUP.md) | Database configuration |

## 🛠️ Technology Stack

### Backend
- **Language:** Go 1.21+
- **Framework:** Gin
- **Database:** PostgreSQL 16+ with pgx driver
- **Queries:** sqlc (type-safe)
- **Migrations:** golang-migrate

### Frontend
- **Framework:** React 19 + TypeScript
- **Build:** Vite
- **Styling:** Tailwind CSS
- **Package Manager:** pnpm (monorepo)

### SDK
- **API:** Web Components (Custom Elements)
- **Build:** tsup (ESM + IIFE)

## 🐛 Troubleshooting

### Backend Issues

```bash
# Check if PostgreSQL is running
docker ps | grep postgres

# Check API health
curl http://localhost:8080/health

# View logs
cd services/api && make db-logs
```

### Frontend Issues

```bash
# Clear and reinstall
rm -rf node_modules apps/*/node_modules packages/*/node_modules
pnpm install

# Type check
pnpm typecheck
```

## 📄 License

Proprietary - KridAI

---

**Need Help?** Check [docs/](./docs/) or contact the development team.
