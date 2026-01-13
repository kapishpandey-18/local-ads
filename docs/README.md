# 📚 KridAI Local Ads - Documentation

Complete documentation for the KridAI Local Ads platform - a self-hosted native advertising solution.

## 🎯 What is KridAI Local Ads?

A full-stack platform for serving **IAB-style Native Ads** that connects local advertisers with website publishers.

### Key Features

- **Native Ads Only** - No banner images, only structured native ad content
- **PostgreSQL Backend** - Type-safe queries with sqlc
- **JWT Authentication** - 24-hour tokens with RBAC
- **CPC Billing** - Atomic budget tracking on clicks
- **Web Component SDK** - Easy publisher integration

## 📖 Documentation Index

### Getting Started

| Document | Description |
|----------|-------------|
| **[SETUP.md](./SETUP.md)** | Complete setup instructions, prerequisites, quick start |
| **[POSTGRESQL_SETUP.md](./POSTGRESQL_SETUP.md)** | Database configuration and management |
| **[AUTH_FLOW.md](./AUTH_FLOW.md)** | Authentication & authorization (JWT, RBAC) |

### Product & Technical

| Document | Description |
|----------|-------------|
| **[PRD.md](./PRD.md)** | Product Requirements Document (v2.0) |

### Legacy/Reference

| Document | Description |
|----------|-------------|
| [MONOREPO_MIGRATION_GUIDE.md](./MONOREPO_MIGRATION_GUIDE.md) | Monorepo conversion details |
| [CONVERSION_SUMMARY.md](./CONVERSION_SUMMARY.md) | Summary of migration changes |

## 🚀 Quick Start

```bash
# 1. Install frontend dependencies
pnpm install

# 2. Setup backend (PostgreSQL + migrations)
cd services/api
make setup

# 3. Start backend
JWT_SECRET=your-secret make run

# 4. Start frontend (new terminal)
cd ..
pnpm dev

# 5. Access dashboards
# Admin:      http://localhost:5173
# Advertiser: http://localhost:5174
# Publisher:  http://localhost:5175
# API:        http://localhost:8080
```

## 🏗️ Architecture Overview

```
┌─────────────────────────────────────────────────────────────┐
│                    React Dashboards                          │
│  Admin (5173) │ Advertiser (5174) │ Publisher (5175)        │
└─────────────────────────┬───────────────────────────────────┘
                          │ REST API (JWT Auth)
                          ▼
┌─────────────────────────────────────────────────────────────┐
│                    Go Backend (8080)                         │
│  Auth │ Campaigns │ Creatives │ Placements │ Ad Serving     │
└─────────────────────────┬───────────────────────────────────┘
                          │
                          ▼
┌─────────────────────────────────────────────────────────────┐
│                    PostgreSQL 16+                            │
│  users │ campaigns │ creatives │ placements │ tracking      │
└─────────────────────────────────────────────────────────────┘
```

## 🔐 Authentication at a Glance

| Setting | Value |
|---------|-------|
| Algorithm | HS256 |
| Expiry | 24 hours |
| Password | bcrypt (cost=12) |

### User Roles

| Role | Access |
|------|--------|
| `admin` | All routes |
| `advertiser` | `/api/advertiser/*` |
| `publisher` | `/api/publisher/*` |

See [AUTH_FLOW.md](./AUTH_FLOW.md) for complete details.

## 📦 Native Ad Formats

| Format | Size | Use Case |
|--------|------|----------|
| `native-billboard` | 300×250 | Sidebar, in-content |
| `native-banner` | 320×50 | Mobile header/footer |

### Native Asset Structure

```json
{
  "headline": "Summer Sale!",       // Required, max 60 chars
  "cta_text": "Shop Now",           // Required, max 20 chars  
  "click_url": "https://...",       // Required
  "description": "...",             // Optional, max 120 chars
  "main_image_url": "https://...",  // Optional
  "logo_url": "https://...",        // Optional
  "brand_name": "..."               // Optional
}
```

## 🛠️ Technology Stack

### Backend
- **Go 1.21+** with Gin framework
- **PostgreSQL 16+** with pgx driver
- **sqlc** for type-safe queries
- **golang-migrate** for migrations

### Frontend
- **React 19** + TypeScript
- **Vite** for builds
- **Tailwind CSS** for styling
- **pnpm** monorepo

### SDK
- **Web Components** (Custom Elements)
- **tsup** for bundling

## 📁 Project Structure

```
local-ads/
├── docs/                    # Documentation (you are here)
├── apps/
│   ├── admin-dashboard/     # Admin console
│   ├── advertiser-dashboard/# Campaign management
│   └── publisher-dashboard/ # Placement management
├── packages/
│   ├── config/              # Shared Tailwind/TS config
│   ├── ui/                  # Shared React components
│   └── sdk/                 # Publisher Web Component
└── services/
    └── api/                 # Go backend
        ├── internal/        # Business logic
        ├── migrations/      # SQL migrations
        └── Makefile         # Dev commands
```

## 📝 API Quick Reference

### Authentication

```bash
# Signup
POST /api/auth/signup
{"email":"...","password":"...","role":"advertiser|publisher|admin"}

# Login
POST /api/auth/login
{"email":"...","password":"..."}
# Returns: {"token":"jwt...","user":{...}}
```

### Protected Routes

```bash
# Header: Authorization: Bearer <token>

# Advertiser routes
GET  /api/advertiser/campaigns
POST /api/advertiser/campaigns
POST /api/advertiser/creatives

# Publisher routes
GET  /api/publisher/placements
POST /api/publisher/placements

# Admin routes
GET  /api/admin/summary
```

### Public Routes (Ad Serving)

```bash
# Fetch native ad
GET /api/public/ads?placementKey=xxx&format=native-billboard

# Track impression
POST /api/public/track/impression

# Click redirect
GET /api/public/redirect?adId=...&creativeId=...&placementId=...
```

## 🔗 Related Resources

### In-Repository

- [Backend README](../services/api/README.md) - Go API documentation
- [Root README](../README.md) - Project overview

### External

- [PostgreSQL Docs](https://www.postgresql.org/docs/)
- [Gin Framework](https://gin-gonic.com/docs/)
- [sqlc](https://docs.sqlc.dev/)
- [React](https://react.dev/)

## 🆘 Getting Help

1. **Setup Issues** → [SETUP.md](./SETUP.md#troubleshooting)
2. **Auth Questions** → [AUTH_FLOW.md](./AUTH_FLOW.md)
3. **Database Problems** → [POSTGRESQL_SETUP.md](./POSTGRESQL_SETUP.md)
4. **Product Details** → [PRD.md](./PRD.md)

---

**Last Updated:** January 13, 2026  
**Version:** 2.0 (PostgreSQL + Native Ads)
