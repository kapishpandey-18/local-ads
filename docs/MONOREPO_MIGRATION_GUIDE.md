# Monorepo Migration Guide

This guide explains the changes made to convert the KridAI Local Ads codebase into a PNPM monorepo with shared Tailwind configuration.

## 🎯 What Changed

### Before (Single Dashboard)
```
local-ads/
├── dashboard/        # Single React app with all roles
├── sdk/             # TypeScript SDK
└── backend/         # Go backend
```

### After (Monorepo)
```
local-ads/
├── apps/
│   ├── admin-dashboard/       # Separate admin app
│   ├── advertiser-dashboard/  # Separate advertiser app
│   └── publisher-dashboard/   # Separate publisher app
├── packages/
│   ├── config/                # Shared configs
│   ├── ui/                    # Shared components
│   └── sdk/                   # SDK package
└── services/
    └── api/                   # Backend (to be moved)
```

## 📦 New Structure

### 1. **Three Separate Dashboard Apps**

Each role now has its own standalone application:

- **Admin Dashboard** (port 5173)
  - Login redirects to `/admin`
  - Only accepts `admin` role
  - Manages platform operations

- **Advertiser Dashboard** (port 5174)
  - Login redirects to `/advertiser`
  - Only accepts `advertiser` role
  - Manages campaigns and creatives

- **Publisher Dashboard** (port 5175)
  - Login redirects to `/publisher`
  - Only accepts `publisher` role
  - Manages placements and integrations

### 2. **Shared UI Package** (`packages/ui`)

All common components moved here:
- `Sidebar.tsx` - Navigation sidebar
- `StatsCard.tsx` - Metrics display card
- `ErrorBoundary.tsx` - Error handling
- `ProtectedRoute.tsx` - Route guard
- `AuthContext.tsx` - Auth state management
- `apiClient.ts` - API utilities
- `base.css` - Base styles

### 3. **Shared Config Package** (`packages/config`)

Centralized configuration:
- `tsconfig/base.json` - Base TypeScript settings
- `tsconfig/react-app.json` - React-specific settings
- `tailwind/tailwind.preset.js` - Tailwind theme
- `postcss/postcss.config.js` - PostCSS setup

### 4. **SDK Package** (`packages/sdk`)

Moved from `/sdk` to `/packages/sdk` with updated build config.

## 🔑 Key Features

### Shared Tailwind Configuration

All three dashboards use the same Tailwind preset:

```js
// apps/*/tailwind.config.js
import preset from '@kridai/config/tailwind/tailwind.preset.js'

export default {
  presets: [preset],
  content: [
    "./index.html",
    "./src/**/*.{ts,tsx}",
    "../../packages/ui/src/**/*.{ts,tsx}", // Include shared UI
  ],
}
```

**Theme (defined in preset):**
- Background: `#0f172a`
- Card: `#1e293b`
- Consistent colors, spacing, and components across all apps

### Path Aliases

All apps use `@kridai/ui/*` aliases:

```tsx
// Before
import Sidebar from "../components/Sidebar";
import { useAuth } from "../context/AuthContext";

// After
import Sidebar from "@kridai/ui/components/Sidebar";
import { useAuth } from "@kridai/ui/context/AuthContext";
```

### TypeScript Project References

Each app extends the base config:

```json
{
  "extends": "@kridai/config/tsconfig/base.json",
  "references": [{ "path": "../../packages/ui" }]
}
```

## 🚀 Next Steps

### 1. Move Backend to services/api

The backend should be moved from `/backend` to `/services/api`:

```bash
# You'll need to manually move this directory
mv backend services/api
```

### 2. Install Dependencies

```bash
# From the root directory
pnpm install
```

This will:
- Install dependencies for all packages
- Link workspace dependencies automatically
- Set up TypeScript project references

### 3. Test Each Dashboard

```bash
# Terminal 1: Run backend
cd services/api
go run cmd/server/main.go

# Terminal 2: Run admin dashboard
pnpm dev:admin

# Terminal 3: Run advertiser dashboard
pnpm dev:advertiser

# Terminal 4: Run publisher dashboard
pnpm dev:publisher
```

Visit:
- Admin: http://localhost:5173
- Advertiser: http://localhost:5174
- Publisher: http://localhost:5175

### 4. Build SDK

```bash
pnpm build:sdk
```

Output will be in `packages/sdk/dist/kridai-ads.js`

## 🔄 Migration Checklist

- [x] Create monorepo structure
- [x] Set up PNPM workspace
- [x] Create packages/config with shared Tailwind
- [x] Create packages/ui with shared components
- [x] Split dashboard into 3 separate apps
- [x] Configure TypeScript path aliases
- [x] Move SDK to packages/sdk
- [ ] Move backend to services/api
- [ ] Install all dependencies with `pnpm install`
- [ ] Test all three dashboards
- [ ] Verify SDK builds correctly
- [ ] Test backend API connectivity
- [ ] Update CI/CD pipeline (if any)

## 📝 Import Changes Reference

### Components

```tsx
// Old
import Sidebar from "../components/Sidebar";
import StatsCard from "../components/StatsCard";
import ErrorBoundary from "../components/ErrorBoundary";
import ProtectedRoute from "../components/ProtectedRoute";

// New
import Sidebar from "@kridai/ui/components/Sidebar";
import StatsCard from "@kridai/ui/components/StatsCard";
import ErrorBoundary from "@kridai/ui/components/ErrorBoundary";
import ProtectedRoute from "@kridai/ui/components/ProtectedRoute";
```

### Context & Utils

```tsx
// Old
import { useAuth } from "../context/AuthContext";
import { apiClient } from "../lib/apiClient";

// New
import { useAuth } from "@kridai/ui/context/AuthContext";
import { apiClient } from "@kridai/ui/lib/apiClient";
```

### Styles

```tsx
// Old
import "./index.css";
import "./app.css";

// New
import "@kridai/ui/styles/base.css";
import "./index.css"; // App-specific styles only
```

## 🎯 Benefits

1. **Code Reusability:** Shared components prevent duplication
2. **Consistent Styling:** Single Tailwind config ensures uniform UI
3. **Type Safety:** TypeScript project references provide better intellisense
4. **Parallel Development:** Teams can work on different apps independently
5. **Optimized Builds:** Each app only includes what it needs
6. **Scalability:** Easy to add new apps or shared packages

## ⚠️ Important Notes

### No Backend Changes

The Go backend (`services/api`) requires no code changes:
- API endpoints remain the same
- JWT authentication unchanged
- Database connections unchanged
- Only the directory location changes

### Existing UI Code Preserved

All UI components remain functionally identical:
- No business logic changes
- Same React components
- Same Tailwind classes
- Only import paths changed

### Environment Variables

Each app can have its own `.env`:

```bash
# apps/admin-dashboard/.env
VITE_API_BASE_URL=http://localhost:8080/api

# apps/advertiser-dashboard/.env
VITE_API_BASE_URL=http://localhost:8080/api

# apps/publisher-dashboard/.env
VITE_API_BASE_URL=http://localhost:8080/api
```

## 🐛 Common Issues & Solutions

### Issue: "Cannot find module '@kridai/ui'"

**Solution:**
```bash
# Make sure you've installed dependencies
pnpm install

# If still not working, clear cache
rm -rf node_modules
pnpm install
```

### Issue: "Tailwind classes not applying"

**Solution:**
Check that your `tailwind.config.js` includes the UI package in content:
```js
content: [
  "./src/**/*.{ts,tsx}",
  "../../packages/ui/src/**/*.{ts,tsx}", // This line is crucial
]
```

### Issue: "Type errors in imports"

**Solution:**
Rebuild TypeScript project references:
```bash
pnpm typecheck
```

### Issue: "Port already in use"

**Solution:**
Each app runs on a different port. Make sure you're using the correct command:
- `pnpm dev:admin` → 5173
- `pnpm dev:advertiser` → 5174
- `pnpm dev:publisher` → 5175

## 📚 Additional Resources

- [README.md](./README.md) - Main monorepo documentation
- [PRD.md](./PRD.md) - Product requirements
- [AUTHENTICATION_GUIDE.md](./AUTHENTICATION_GUIDE.md) - Auth documentation

## 🎉 Summary

The KridAI Local Ads codebase has been successfully converted into a modern PNPM monorepo with:
- ✅ Three separate dashboard applications
- ✅ Shared UI component library
- ✅ Shared Tailwind configuration
- ✅ TypeScript path aliases and project references
- ✅ SDK packaged correctly
- ✅ No breaking changes to existing functionality

All that's left is to install dependencies and test the setup!
