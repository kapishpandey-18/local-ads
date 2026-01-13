# Authentication & Authorization Flow

This document explains the complete authentication and authorization system for the KridAI Ads platform.

## Table of Contents

- [Overview](#overview)
- [User Roles](#user-roles)
- [Authentication Flow](#authentication-flow)
- [JWT Token Structure](#jwt-token-structure)
- [API Endpoints](#api-endpoints)
- [Route Permissions](#route-permissions)
- [Error Handling](#error-handling)
- [Code Examples](#code-examples)
- [Security Considerations](#security-considerations)
- [Implementation Details](#implementation-details)

---

## Overview

The KridAI Ads platform uses **JWT (JSON Web Tokens)** for authentication combined with **Role-Based Access Control (RBAC)** for authorization.

### Key Features

- Stateless authentication (no server-side sessions)
- Role-based route protection
- Secure password hashing with bcrypt
- Token expiration (72 hours)
- CORS support for frontend applications

### Tech Stack

| Component | Technology |
|-----------|------------|
| Password Hashing | bcrypt |
| Token Format | JWT (HS256) |
| Token Library | golang-jwt/jwt/v5 |
| Web Framework | Gin |

---

## User Roles

The system supports three user roles with distinct permissions:

```
┌─────────────────────────────────────────────────────────────────┐
│                        USER ROLES                                │
├─────────────────┬─────────────────┬─────────────────────────────┤
│   ADVERTISER    │    PUBLISHER    │           ADMIN             │
├─────────────────┼─────────────────┼─────────────────────────────┤
│ • Create        │ • Create        │ • View all metrics          │
│   campaigns     │   placements    │ • Suspend users             │
│ • Create native │ • View earnings │ • Suspend campaigns         │
│   creatives     │ • Get SDK code  │ • Suspend placements        │
│ • View stats    │ • View stats    │ • System administration     │
│ • Manage budget │                 │                             │
├─────────────────┼─────────────────┼─────────────────────────────┤
│ PAYS for clicks │ EARNS from ads  │ MANAGES the platform        │
└─────────────────┴─────────────────┴─────────────────────────────┘
```

### Role Definitions

| Role | Value | Description |
|------|-------|-------------|
| Advertiser | `advertiser` | Creates and manages ad campaigns |
| Publisher | `publisher` | Provides ad placement inventory |
| Admin | `admin` | Platform administration |

---

## Authentication Flow

### Visual Flow Diagram

```
                           SIGNUP FLOW
┌──────────┐                                    ┌──────────┐
│          │  POST /api/auth/signup             │          │
│  Client  │ ──────────────────────────────────►│  Server  │
│          │  {email, password, role}           │          │
│          │                                    │          │
│          │  ◄──────────────────────────────── │          │
│          │  {id: "uuid"}                      │          │
└──────────┘                                    └──────────┘

                           LOGIN FLOW
┌──────────┐                                    ┌──────────┐
│          │  POST /api/auth/login              │          │
│  Client  │ ──────────────────────────────────►│  Server  │
│          │  {email, password}                 │          │
│          │                                    │          │
│          │  ◄──────────────────────────────── │          │
│          │  {token: "jwt...", user: {...}}    │          │
└──────────┘                                    └──────────┘

                     PROTECTED REQUEST FLOW
┌──────────┐                                    ┌──────────┐
│          │  GET /api/advertiser/campaigns     │          │
│  Client  │ ──────────────────────────────────►│  Server  │
│          │  Authorization: Bearer <JWT>       │          │
│          │                                    │          │
│          │  ◄──────────────────────────────── │          │
│          │  {data} or 401/403 error           │          │
└──────────┘                                    └──────────┘
```

### Step 1: User Registration (Signup)

**Endpoint:** `POST /api/auth/signup`

**Request:**
```json
{
  "email": "user@example.com",
  "password": "securePassword123",
  "role": "advertiser"
}
```

**Process:**
1. Validate email format
2. Validate password (minimum 6 characters)
3. Validate role (must be: `admin`, `advertiser`, or `publisher`)
4. Check if email already exists
5. Hash password using bcrypt (cost factor: 10)
6. Generate UUID for user
7. Store user in database
8. Return user ID

**Response (201 Created):**
```json
{
  "id": "550e8400-e29b-41d4-a716-446655440000"
}
```

**Errors:**
| Status | Error | Cause |
|--------|-------|-------|
| 400 | `invalid email` | Malformed email address |
| 400 | `invalid role` | Role not one of allowed values |
| 400 | `password too short` | Less than 6 characters |
| 500 | `could not create user` | Database error or duplicate email |

---

### Step 2: User Login

**Endpoint:** `POST /api/auth/login`

**Request:**
```json
{
  "email": "user@example.com",
  "password": "securePassword123"
}
```

**Process:**
1. Find user by email (case-insensitive)
2. Compare password with stored bcrypt hash
3. Generate JWT token with claims
4. Return token and user info

**Response (200 OK):**
```json
{
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VySWQiOiI1NTBlODQwMC1lMjliLTQxZDQtYTcxNi00NDY2NTU0NDAwMDAiLCJyb2xlIjoiYWR2ZXJ0aXNlciIsInN1YiI6IjU1MGU4NDAwLWUyOWItNDFkNC1hNzE2LTQ0NjY1NTQ0MDAwMCIsImV4cCI6MTcwNTEyMzQ1NiwiaWF0IjoxNzA0ODY0MjU2fQ.SflKxwRJSMeKKF2QT4fwpMeJf36POk6yJV_adQssw5c",
  "user": {
    "id": "550e8400-e29b-41d4-a716-446655440000",
    "role": "advertiser"
  }
}
```

**Errors:**
| Status | Error | Cause |
|--------|-------|-------|
| 400 | `invalid email` | Malformed email |
| 401 | `invalid credentials` | Wrong email or password |
| 500 | `token creation failed` | Server error |

---

### Step 3: Accessing Protected Routes

**Include the JWT token in the Authorization header:**

```
Authorization: Bearer <token>
```

**Example Request:**
```http
GET /api/advertiser/campaigns HTTP/1.1
Host: localhost:8080
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
Content-Type: application/json
```

**Middleware Process:**
1. Extract `Authorization` header
2. Validate "Bearer " prefix
3. Parse and verify JWT signature
4. Check token expiration
5. Extract user ID and role from claims
6. Verify role is allowed for the route
7. Inject user context into request
8. Proceed to handler (or return error)

---

## JWT Token Structure

### Token Format

```
Header.Payload.Signature

┌─────────────────────────────────────────────────────────────────┐
│ eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9                            │  ← Header
│ .                                                                │
│ eyJ1c2VySWQiOiI1NTBlODQwMC4uLiIsInJvbGUiOiJhZHZlcnRpc2VyIn0    │  ← Payload
│ .                                                                │
│ SflKxwRJSMeKKF2QT4fwpMeJf36POk6yJV_adQssw5c                     │  ← Signature
└─────────────────────────────────────────────────────────────────┘
```

### Header (Decoded)

```json
{
  "alg": "HS256",
  "typ": "JWT"
}
```

### Payload (Claims)

```json
{
  "userId": "550e8400-e29b-41d4-a716-446655440000",
  "role": "advertiser",
  "sub": "550e8400-e29b-41d4-a716-446655440000",
  "exp": 1705123456,
  "iat": 1704864256
}
```

| Claim | Type | Description |
|-------|------|-------------|
| `userId` | string (UUID) | User's unique identifier |
| `role` | string | User's role (advertiser/publisher/admin) |
| `sub` | string | Subject (same as userId) |
| `exp` | number | Expiration timestamp (Unix) |
| `iat` | number | Issued at timestamp (Unix) |

### Token Lifetime

- **Duration:** 72 hours (3 days)
- **Refresh:** Not implemented (re-login required)

---

## API Endpoints

### Public Endpoints (No Auth)

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/signup` | Create new user account |
| POST | `/api/auth/login` | Authenticate and get JWT |
| GET | `/api/public/ads` | Fetch native ad |
| GET | `/api/public/redirect` | Click tracking redirect |
| POST | `/api/public/track/impression` | Track ad impression |
| GET | `/health` | Health check |

### Protected Endpoints

#### Advertiser Routes (`/api/advertiser/*`)

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/advertiser/campaigns` | Create campaign |
| GET | `/api/advertiser/campaigns` | List campaigns |
| POST | `/api/advertiser/creatives` | Create native creative |
| GET | `/api/advertiser/campaigns/:id/creatives` | List creatives |
| GET | `/api/advertiser/campaigns/:id/stats` | Get campaign stats |

#### Publisher Routes (`/api/publisher/*`)

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/publisher/placements` | Create placement |
| GET | `/api/publisher/placements` | List placements |
| GET | `/api/publisher/formats` | List supported formats |

#### Admin Routes (`/api/admin/*`)

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/admin/summary` | Admin dashboard summary |

---

## Route Permissions

```
┌────────────────────────┬─────────────┬───────────┬─────────┐
│ Route                  │ Advertiser  │ Publisher │ Admin   │
├────────────────────────┼─────────────┼───────────┼─────────┤
│ /api/auth/*            │     ✓       │     ✓     │    ✓    │
│ /api/public/*          │     ✓       │     ✓     │    ✓    │
│ /api/advertiser/*      │     ✓       │     ✗     │    ✗    │
│ /api/publisher/*       │     ✗       │     ✓     │    ✗    │
│ /api/admin/*           │     ✗       │     ✗     │    ✓    │
└────────────────────────┴─────────────┴───────────┴─────────┘
```

---

## Error Handling

### Authentication Errors

| HTTP Status | Error Message | Description |
|-------------|---------------|-------------|
| 400 | `invalid email` | Email format validation failed |
| 400 | `invalid role` | Role not advertiser/publisher/admin |
| 400 | `password too short` | Password less than 6 characters |
| 401 | `missing token` | No Authorization header |
| 401 | `invalid token` | Malformed or tampered JWT |
| 401 | `unauthorized` | Token expired or invalid signature |
| 401 | `invalid credentials` | Wrong email or password |
| 401 | `invalid user` | User ID in token is invalid |
| 403 | `forbidden` | User role not allowed for route |
| 500 | `unable to hash password` | Server error during signup |
| 500 | `token creation failed` | Server error during login |
| 500 | `could not create user` | Database error |

### Error Response Format

```json
{
  "error": "error message here"
}
```

---

## Code Examples

### Complete Advertiser Flow

#### 1. Create Account

```bash
curl -X POST http://localhost:8080/api/auth/signup \
  -H "Content-Type: application/json" \
  -d '{
    "email": "advertiser@company.com",
    "password": "securePassword123",
    "role": "advertiser"
  }'
```

Response:
```json
{"id": "a1b2c3d4-e5f6-7890-abcd-ef1234567890"}
```

#### 2. Login

```bash
curl -X POST http://localhost:8080/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "advertiser@company.com",
    "password": "securePassword123"
  }'
```

Response:
```json
{
  "token": "eyJhbGciOiJIUzI1NiIs...",
  "user": {
    "id": "a1b2c3d4-e5f6-7890-abcd-ef1234567890",
    "role": "advertiser"
  }
}
```

#### 3. Save Token

```bash
export TOKEN="eyJhbGciOiJIUzI1NiIs..."
```

#### 4. Create Campaign

```bash
curl -X POST http://localhost:8080/api/advertiser/campaigns \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Summer Sale 2026",
    "budgetTotal": 5000,
    "budgetDaily": 200,
    "cpc": 0.50,
    "startDate": "2026-06-01T00:00:00Z",
    "endDate": "2026-08-31T23:59:59Z",
    "target": {
      "cities": ["mumbai", "delhi"],
      "categories": ["shopping", "lifestyle"]
    }
  }'
```

#### 5. Create Native Creative

```bash
curl -X POST http://localhost:8080/api/advertiser/creatives \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "campaignId": "campaign-uuid-here",
    "format": "native-billboard",
    "assets": {
      "headline": "Summer Sale - Up to 50% Off!",
      "description": "Shop the best deals of the season",
      "cta_text": "Shop Now",
      "main_image_url": "https://cdn.example.com/summer-sale.jpg",
      "logo_url": "https://cdn.example.com/logo.png",
      "brand_name": "My Brand",
      "click_url": "https://mystore.com/summer-sale"
    }
  }'
```

#### 6. View Campaign Stats

```bash
curl -X GET "http://localhost:8080/api/advertiser/campaigns/$CAMPAIGN_ID/stats" \
  -H "Authorization: Bearer $TOKEN"
```

Response:
```json
{
  "impressions": 15420,
  "clicks": 342,
  "ctr": 0.0222
}
```

---

### Complete Publisher Flow

#### 1. Create Account

```bash
curl -X POST http://localhost:8080/api/auth/signup \
  -H "Content-Type: application/json" \
  -d '{
    "email": "publisher@website.com",
    "password": "securePassword123",
    "role": "publisher"
  }'
```

#### 2. Login & Save Token

```bash
curl -X POST http://localhost:8080/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "publisher@website.com",
    "password": "securePassword123"
  }'

export TOKEN="eyJhbGciOiJIUzI1NiIs..."
```

#### 3. Check Supported Formats

```bash
curl -X GET http://localhost:8080/api/publisher/formats \
  -H "Authorization: Bearer $TOKEN"
```

Response:
```json
{
  "formats": [
    {"format": "native-banner", "width": 320, "height": 50},
    {"format": "native-billboard", "width": 300, "height": 250}
  ]
}
```

#### 4. Create Placement

```bash
curl -X POST http://localhost:8080/api/publisher/placements \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Homepage Sidebar",
    "placementKey": "home-sidebar-1",
    "format": "native-billboard",
    "websiteUrl": "https://mywebsite.com",
    "category": "technology",
    "city": "mumbai"
  }'
```

#### 5. List Placements

```bash
curl -X GET http://localhost:8080/api/publisher/placements \
  -H "Authorization: Bearer $TOKEN"
```

---

### JavaScript/Frontend Example

```javascript
// Auth service
class AuthService {
  constructor(baseUrl) {
    this.baseUrl = baseUrl;
    this.token = localStorage.getItem('token');
  }

  async signup(email, password, role) {
    const response = await fetch(`${this.baseUrl}/api/auth/signup`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password, role })
    });
    return response.json();
  }

  async login(email, password) {
    const response = await fetch(`${this.baseUrl}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password })
    });
    const data = await response.json();
    if (data.token) {
      this.token = data.token;
      localStorage.setItem('token', data.token);
    }
    return data;
  }

  async fetchProtected(endpoint) {
    const response = await fetch(`${this.baseUrl}${endpoint}`, {
      headers: {
        'Authorization': `Bearer ${this.token}`,
        'Content-Type': 'application/json'
      }
    });
    if (response.status === 401) {
      this.logout();
      throw new Error('Session expired');
    }
    return response.json();
  }

  logout() {
    this.token = null;
    localStorage.removeItem('token');
  }

  isLoggedIn() {
    return !!this.token;
  }
}

// Usage
const auth = new AuthService('http://localhost:8080');

// Login
const { token, user } = await auth.login('user@example.com', 'password');
console.log(`Logged in as ${user.role}`);

// Fetch campaigns (advertiser only)
const campaigns = await auth.fetchProtected('/api/advertiser/campaigns');
```

---

## Security Considerations

### Password Security

- **Hashing:** bcrypt with cost factor 10
- **Minimum Length:** 6 characters
- **Storage:** Only hash stored, never plain text

### Token Security

- **Algorithm:** HS256 (HMAC-SHA256)
- **Secret:** Configured via `JWT_SECRET` environment variable
- **Expiration:** 72 hours
- **Transport:** Always use HTTPS in production

### Best Practices

1. **Use HTTPS** in production to prevent token interception
2. **Store tokens securely** (httpOnly cookies or secure storage)
3. **Set strong JWT_SECRET** (minimum 32 characters, random)
4. **Implement token refresh** for better UX (future enhancement)
5. **Log authentication events** for security monitoring
6. **Rate limit auth endpoints** to prevent brute force attacks

### Environment Variables

```bash
# Required
JWT_SECRET=your-super-secret-key-minimum-32-characters

# Generate a secure secret:
openssl rand -base64 32
```

---

## Implementation Details

### File Structure

```
internal/
├── domain/
│   └── users/
│       ├── model.go        # User struct definition
│       └── repository.go   # Database operations
├── http/
│   ├── handlers/
│   │   └── auth.go         # Signup & Login handlers
│   ├── middleware/
│   │   └── auth.go         # JWT validation middleware
│   └── router.go           # Route definitions
└── config/
    └── config.go           # JWT_SECRET loading
```

### Key Code Components

#### User Model (`internal/domain/users/model.go`)

```go
type User struct {
    ID           uuid.UUID `json:"id"`
    Email        string    `json:"email"`
    PasswordHash string    `json:"-"`  // Never serialized to JSON
    Role         string    `json:"role"`
    CreatedAt    time.Time `json:"createdAt"`
}
```

#### JWT Claims (`internal/http/middleware/auth.go`)

```go
type AuthClaims struct {
    UserID string `json:"userId"`
    Role   string `json:"role"`
    jwt.RegisteredClaims
}
```

#### Auth Middleware

```go
func AuthMiddleware(secret string, allowedRoles ...string) gin.HandlerFunc {
    return func(c *gin.Context) {
        // 1. Extract token from header
        // 2. Validate JWT signature
        // 3. Check expiration
        // 4. Verify role permissions
        // 5. Inject user context
        // 6. Call next handler or abort
    }
}
```

---

## Troubleshooting

### Common Issues

| Problem | Cause | Solution |
|---------|-------|----------|
| `missing token` | No Authorization header | Add `Authorization: Bearer <token>` |
| `invalid token` | Malformed JWT | Check token format |
| `unauthorized` | Token expired | Re-login to get new token |
| `forbidden` | Wrong role | Use correct user role |
| `invalid credentials` | Wrong password | Check email/password |

### Debug Tips

1. **Decode JWT online:** https://jwt.io
2. **Check token expiration:** Look at `exp` claim
3. **Verify role:** Check `role` claim matches required role
4. **Test with curl:** Easier to debug than frontend

---

## Future Enhancements

- [ ] Token refresh endpoint
- [ ] Password reset flow
- [ ] Email verification
- [ ] OAuth2 / Social login
- [ ] Two-factor authentication (2FA)
- [ ] Session management
- [ ] Rate limiting on auth endpoints

---

**Last Updated:** January 2026  
**Version:** 1.0
