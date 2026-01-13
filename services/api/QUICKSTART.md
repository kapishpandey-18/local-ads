# Quick Start Guide - KridAI Ads Backend

## 🚀 Get Started in 5 Minutes

### Prerequisites

- Go 1.21+
- Docker & Docker Compose
- Make

### Step 1: Install Development Tools

```bash
make install-tools
```

This installs:
- `migrate` - Database migrations
- `sqlc` - SQL code generator
- `golangci-lint` - Linter
- `air` - Hot reload

### Step 2: Start PostgreSQL

```bash
make db-up
```

This starts PostgreSQL with:
- **User**: `kridai`
- **Password**: `kridai_secret`
- **Database**: `kridai_ads`
- **Port**: `5432`

### Step 3: Run Migrations

```bash
make migrate-up
```

### Step 4: Setup Environment

```bash
# Copy example env file
cp .env.example .env

# Generate a JWT secret
openssl rand -base64 32

# Edit .env and set JWT_SECRET
```

### Step 5: Run the Server

```bash
make run
```

You should see:
```json
{"level":"info","msg":"connected to PostgreSQL database"}
{"level":"info","msg":"starting KridAI Ads backend","port":"8080"}
```

### Step 6: Test It Works

```bash
curl http://localhost:8080/health
```

Expected response:
```json
{"db":"connected","status":"ok"}
```

---

## 📚 Useful Commands

### Database
```bash
make db-up          # Start PostgreSQL
make db-down        # Stop PostgreSQL
make db-shell       # Open psql shell
make db-reset       # Reset database
```

### Migrations
```bash
make migrate-up     # Apply migrations
make migrate-down   # Rollback migrations
make migrate-down-1 # Rollback one migration
```

### Development
```bash
make run            # Run server
make run-dev        # Run with hot reload
make test           # Run tests
make lint           # Run linter
```

### Full Setup
```bash
make setup          # Install deps + start DB + migrate
make dev            # Start DB + migrate + run server
```

---

## 🔧 Common Issues & Solutions

### Issue: "JWT_SECRET must be set"
**Solution:** Create `.env` file with JWT_SECRET
```bash
cp .env.example .env
# Edit .env and set JWT_SECRET
```

### Issue: PostgreSQL connection error
**Solution:** Make sure PostgreSQL is running
```bash
# Check if container is running
docker ps | grep postgres

# Start if not running
make db-up
```

### Issue: Migration errors
**Solution:** Check migration status
```bash
make migrate-version
# Force version if stuck
make migrate-force VERSION=1
```

### Issue: Port 8080 already in use
**Solution:** Change port in `.env` file
```bash
PORT=8081
```

---

## 📖 Test API Endpoints

### Register a user:
```bash
curl -X POST http://localhost:8080/api/auth/signup \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "password": "password123",
    "role": "advertiser"
  }'
```

### Login:
```bash
curl -X POST http://localhost:8080/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "password": "password123"
  }'
```

### Create a campaign (with JWT):
```bash
TOKEN="your-jwt-token"
curl -X POST http://localhost:8080/api/advertiser/campaigns \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Summer Sale",
    "budgetTotal": 1000,
    "budgetDaily": 100,
    "startDate": "2026-01-01T00:00:00Z",
    "endDate": "2026-12-31T23:59:59Z"
  }'
```

---

## 🏗️ Architecture Overview

```
Request Flow:
  Client → Router → Middleware (Auth/CORS) → Handler → Repository → PostgreSQL
```

**Key Components:**
- **Handlers** - HTTP request processing
- **Services** - Business logic (ad selection)
- **Repositories** - Database operations (pgx)
- **Middleware** - Authentication, CORS, logging

**API Endpoints:**
- `/api/auth/*` - Authentication (no auth required)
- `/api/advertiser/*` - Campaign management (JWT: advertiser role)
- `/api/publisher/*` - Placement management (JWT: publisher role)
- `/api/admin/*` - Admin operations (JWT: admin role)
- `/api/public/*` - Ad serving & tracking (no auth)

---

## 💡 Development Tips

1. **Hot Reload** - Use `air` for automatic restart:
   ```bash
   make run-dev
   ```

2. **Database GUI** - Use any PostgreSQL client:
   - [TablePlus](https://tableplus.com/)
   - [pgAdmin](https://www.pgadmin.org/)
   - [DBeaver](https://dbeaver.io/)

3. **API Testing** - Use tools like:
   - [Postman](https://www.postman.com/)
   - [Insomnia](https://insomnia.rest/)
   - [HTTPie](https://httpie.io/)

4. **Logging** - Uses structured logging with Zap

---

## 📞 Need Help?

- Check `README.md` for detailed documentation
- See `../../../docs/POSTGRESQL_SETUP.md` for database setup
- Review code in `internal/` directories

**Happy Coding! 🎉**
