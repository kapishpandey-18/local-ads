# Setup Guide - KridAI Local Ads Platform

Complete setup instructions for the KridAI Local Ads monorepo with PostgreSQL backend and Native Ads.

## 📋 Prerequisites

Before you begin, ensure you have:

| Requirement | Version | Check Command |
|-------------|---------|---------------|
| Node.js | 18+ | `node --version` |
| pnpm | 8+ | `pnpm --version` |
| Go | 1.21+ | `go version` |
| Docker | Latest | `docker --version` |

### Install Development Tools

```bash
# Install pnpm (if not installed)
npm install -g pnpm

# Install Go tools (from services/api directory)
cd services/api
make install-tools
```

This installs:
- `sqlc` - SQL code generator
- `golang-migrate` - Database migration tool
- `golangci-lint` - Go linter
- `air` - Hot reload for Go

## 🚀 Quick Start (5 Minutes)

### Step 1: Install Dependencies

```bash
# From repository root
cd local-ads
pnpm install
```

### Step 2: Setup Backend

```bash
cd services/api

# One command to setup everything
make setup
```

This will:
1. Install Go dependencies
2. Start PostgreSQL in Docker
3. Apply database migrations
4. Generate sqlc code

### Step 3: Configure Environment

Create `.env` file in `services/api/`:

```bash
# services/api/.env
DATABASE_URL=postgres://kridai:kridai_secret@localhost:5432/kridai_ads?sslmode=disable
JWT_SECRET=your-super-secret-key-change-in-production
PORT=8080
```

> ⚠️ **Important:** Use a strong, unique `JWT_SECRET` in production!

### Step 4: Start Backend

```bash
cd services/api
make run
```

Backend runs on **http://localhost:8080**

### Step 5: Start Frontend Dashboards

```bash
# From root directory (new terminal)
pnpm dev
```

This starts all three dashboards:
- **Admin:** http://localhost:5173
- **Advertiser:** http://localhost:5174
- **Publisher:** http://localhost:5175

### Step 6: Verify Setup

```bash
# Test API health
curl http://localhost:8080/health
# Response: {"db":"connected","status":"ok"}

# Create test user
curl -X POST http://localhost:8080/api/auth/signup \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@test.com","password":"test123","role":"admin"}'
```

## 🗄️ Database Setup (PostgreSQL)

### Using Docker (Recommended)

```bash
cd services/api

# Start PostgreSQL container
make db-up

# Apply migrations
make migrate-up

# Check status
make db-shell
\dt  # List tables
\q   # Exit
```

### Database Configuration

| Setting | Value |
|---------|-------|
| Host | localhost |
| Port | 5432 |
| User | kridai |
| Password | kridai_secret |
| Database | kridai_ads |

### Connection String

```
postgres://kridai:kridai_secret@localhost:5432/kridai_ads?sslmode=disable
```

### Available Make Commands

```bash
make db-up          # Start PostgreSQL container
make db-down        # Stop PostgreSQL container
make db-reset       # Reset database (stop, start, migrate)
make db-shell       # Open psql shell
make db-logs        # View PostgreSQL logs

make migrate-up     # Apply all migrations
make migrate-down   # Rollback all migrations
make migrate-down-1 # Rollback one migration

make sqlc-gen       # Generate Go code from SQL queries
```

## 🔐 Authentication Setup

### Auth Configuration (PRD Compliant)

| Setting | Value | Notes |
|---------|-------|-------|
| JWT Algorithm | HS256 | HMAC-SHA256 |
| JWT Expiry | 24 hours | Configurable |
| Password Hash | bcrypt | Cost factor = 12 |

### User Roles

```
┌─────────────────────────────────────────────────────────────┐
│                         admin                                │
│  ┌─────────────────────────────────────────────────────┐   │
│  │  Can access ALL protected routes                     │   │
│  │  /api/advertiser/* + /api/publisher/* + /api/admin/* │   │
│  └─────────────────────────────────────────────────────┘   │
├─────────────────────────────────────────────────────────────┤
│     advertiser                │         publisher           │
│  /api/advertiser/*            │      /api/publisher/*       │
│  - Campaigns                  │      - Placements           │
│  - Creatives                  │      - SDK Integration      │
│  - Stats                      │      - Stats                │
└───────────────────────────────┴─────────────────────────────┘
```

### Test Authentication

```bash
# 1. Create admin user
curl -X POST http://localhost:8080/api/auth/signup \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@test.com","password":"test123","role":"admin"}'

# Response:
# {"id":"uuid","email":"admin@test.com","role":"admin","createdAt":"2026-01-13T..."}

# 2. Login to get JWT token
curl -X POST http://localhost:8080/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@test.com","password":"test123"}'

# Response:
# {"token":"eyJhbG...","user":{"id":"uuid","email":"admin@test.com","role":"admin"}}

# 3. Access protected route
TOKEN="eyJhbG..."
curl -X GET http://localhost:8080/api/admin/summary \
  -H "Authorization: Bearer $TOKEN"
```

## 📦 Building for Production

### Build All

```bash
# Build frontend apps and SDK
pnpm build

# Build backend binary
cd services/api
go build -o server cmd/server/main.go
```

### Build Outputs

```
apps/admin-dashboard/dist/       # Admin static files
apps/advertiser-dashboard/dist/  # Advertiser static files
apps/publisher-dashboard/dist/   # Publisher static files
packages/sdk/dist/kridai-ads.js  # SDK bundle
services/api/server              # Go binary
```

### Production Environment

```bash
# Backend .env
DATABASE_URL=postgres://user:pass@prod-host:5432/kridai_ads?sslmode=require
JWT_SECRET=<strong-random-secret>
PORT=8080

# Frontend .env
VITE_API_BASE_URL=https://api.yourdomain.com
```

## 🎨 Frontend Development

### Tailwind Configuration

All dashboards share a single Tailwind preset:

```js
// packages/config/tailwind/tailwind.preset.js
module.exports = {
  theme: {
    extend: {
      colors: {
        background: "#0f172a",  // Dark slate
        card: "#1e293b",        // Card background
      },
    },
  },
}
```

### Shared UI Components

```tsx
// Import from @kridai/ui
import Sidebar from '@kridai/ui/components/Sidebar';
import { useAuth } from '@kridai/ui/context/AuthContext';
import { apiClient } from '@kridai/ui/lib/apiClient';
import '@kridai/ui/styles/base.css';
```

### Hot Reload

- Frontend changes → Instant reload (Vite HMR)
- Shared UI changes → Instant reload across all apps
- Backend changes → Restart required (or use `air` for hot reload)

## 📁 Project Structure Reference

```
local-ads/
├── pnpm-workspace.yaml           # Workspace config
├── package.json                  # Root scripts
├── docs/
│   ├── README.md                 # Documentation index
│   ├── SETUP.md                  # This file
│   ├── AUTH_FLOW.md              # Auth documentation
│   ├── PRD.md                    # Product requirements
│   └── POSTGRESQL_SETUP.md       # Database setup
├── apps/
│   ├── admin-dashboard/          # Admin React app
│   ├── advertiser-dashboard/     # Advertiser React app
│   └── publisher-dashboard/      # Publisher React app
├── packages/
│   ├── config/                   # Shared configs
│   │   ├── tailwind/             # Tailwind preset
│   │   └── tsconfig/             # TypeScript configs
│   ├── ui/                       # Shared React components
│   │   ├── components/           # Sidebar, StatsCard, etc.
│   │   ├── context/              # AuthContext
│   │   └── lib/                  # API client
│   └── sdk/                      # Publisher SDK
└── services/
    └── api/                      # Go backend
        ├── cmd/server/           # Entry point
        ├── internal/
        │   ├── config/           # Environment config
        │   ├── domain/           # Business logic
        │   │   ├── users/        # User + Auth service
        │   │   ├── campaigns/    # Campaign management
        │   │   ├── creatives/    # Native ad creatives
        │   │   ├── placements/   # Publisher placements
        │   │   └── metrics/      # Tracking
        │   ├── http/
        │   │   ├── handlers/     # HTTP handlers
        │   │   ├── middleware/   # Auth, CORS, Rate limit
        │   │   └── router.go     # Route definitions
        │   └── infra/
        │       ├── postgres/     # Database connection
        │       └── logger/       # Structured logging
        ├── migrations/           # SQL migrations
        ├── internal/db/queries/  # sqlc query files
        ├── docker-compose.yml    # PostgreSQL container
        ├── Makefile              # Dev commands
        └── sqlc.yaml             # sqlc config
```

## 📝 Available Scripts

### Root Level (pnpm)

```bash
pnpm install          # Install all dependencies
pnpm dev              # Run all dashboards in parallel
pnpm dev:admin        # Run admin dashboard only
pnpm dev:advertiser   # Run advertiser dashboard only
pnpm dev:publisher    # Run publisher dashboard only
pnpm build            # Build all apps + SDK
pnpm lint             # Lint all packages
pnpm typecheck        # Type check all packages
pnpm clean            # Clean build artifacts
```

### Backend Level (make)

```bash
# Database
make db-up            # Start PostgreSQL
make db-down          # Stop PostgreSQL
make db-reset         # Reset database
make db-shell         # Open psql shell

# Migrations
make migrate-up       # Apply migrations
make migrate-down     # Rollback migrations
make migrate-create NAME=xxx  # Create new migration

# Code Generation
make sqlc-gen         # Generate Go code from SQL

# Development
make run              # Run server
make test             # Run tests
make lint             # Run linter

# Setup
make setup            # Full setup (deps + db + migrations)
make install-tools    # Install dev tools
```

## 🐛 Troubleshooting

### Database Connection Failed

```bash
# Check if PostgreSQL is running
docker ps | grep kridai-postgres

# Start if not running
cd services/api && make db-up

# Check connection
make db-shell
```

### Port Already in Use

```bash
# Find process
lsof -i :8080  # Backend
lsof -i :5173  # Admin dashboard

# Kill process
kill -9 <PID>
```

### Migration Failed

```bash
# Check current version
make migrate-version

# Force specific version
make migrate-force VERSION=1

# Re-run migrations
make migrate-up
```

### sqlc Generation Errors

```bash
# Verify sqlc is installed
sqlc version

# Check for SQL syntax errors
sqlc compile

# Regenerate
make sqlc-clean
make sqlc-gen
```

### Frontend Module Not Found

```bash
# Clear and reinstall
rm -rf node_modules apps/*/node_modules packages/*/node_modules
pnpm install
```

### JWT/Auth Issues

```bash
# Verify JWT_SECRET is set
echo $JWT_SECRET

# Check token expiry (should be 24 hours)
# Decode JWT payload at jwt.io

# Verify role access
# admin can access ALL routes
# advertiser can only access /api/advertiser/*
# publisher can only access /api/publisher/*
```

## ✅ Verification Checklist

### Backend

- [ ] PostgreSQL container running (`docker ps`)
- [ ] Migrations applied (`make migrate-version`)
- [ ] API responds to health check (`curl localhost:8080/health`)
- [ ] Can create user via signup endpoint
- [ ] Can login and receive JWT token
- [ ] Protected routes require valid token

### Frontend

- [ ] Dependencies installed (`pnpm install`)
- [ ] All dashboards start (`pnpm dev`)
- [ ] Can access admin dashboard at localhost:5173
- [ ] Can access advertiser dashboard at localhost:5174
- [ ] Can access publisher dashboard at localhost:5175
- [ ] Login/Register forms work

### Integration

- [ ] Frontend can call backend API
- [ ] Auth flow works end-to-end
- [ ] Protected routes redirect to login

## 📚 Next Steps

After setup is complete:

1. **Read the PRD** - [docs/PRD.md](./PRD.md) for product details
2. **Understand Auth** - [docs/AUTH_FLOW.md](./AUTH_FLOW.md) for authentication
3. **Create Test Data** - Use the API to create campaigns and placements
4. **Test SDK** - Embed native ads on a test page

---

**Questions?** Check [AUTH_FLOW.md](./AUTH_FLOW.md) for auth details or [PRD.md](./PRD.md) for product requirements.
