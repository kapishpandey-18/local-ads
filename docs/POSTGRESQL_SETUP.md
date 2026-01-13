# PostgreSQL Setup Guide

This guide walks you through setting up PostgreSQL for the KridAI Ads Backend API.

## Local Development (Docker)

The easiest way to run PostgreSQL locally is with Docker:

```bash
cd services/api
make db-up
```

This starts a PostgreSQL 16 container with:
- **Username**: `kridai`
- **Password**: `kridai_secret`
- **Database**: `kridai_ads`
- **Port**: `5432`

### Run Migrations

```bash
make migrate-up
```

### Verify Connection

```bash
make db-shell
# You should see: kridai_ads=#
```

## Production Setup

### Option 1: Self-Hosted PostgreSQL

1. Install PostgreSQL 16+
2. Create database and user:

```sql
CREATE USER kridai WITH PASSWORD 'your-secure-password';
CREATE DATABASE kridai_ads OWNER kridai;
GRANT ALL PRIVILEGES ON DATABASE kridai_ads TO kridai;
```

3. Update your `.env`:

```bash
DATABASE_URL=postgres://kridai:your-secure-password@your-host:5432/kridai_ads?sslmode=require
```

4. Run migrations:

```bash
make migrate-up
```

### Option 2: Managed PostgreSQL (Recommended)

Use a managed service like:
- **Supabase** (free tier available)
- **Neon** (serverless, free tier)
- **AWS RDS**
- **Google Cloud SQL**
- **Azure Database for PostgreSQL**

#### Supabase Setup

1. Create a new project at [supabase.com](https://supabase.com)
2. Go to Settings → Database → Connection string
3. Copy the URI format connection string
4. Update your `.env`:

```bash
DATABASE_URL=postgres://postgres:[YOUR-PASSWORD]@db.[YOUR-PROJECT-REF].supabase.co:5432/postgres?sslmode=require
```

#### Neon Setup

1. Create a project at [neon.tech](https://neon.tech)
2. Copy the connection string from the dashboard
3. Update your `.env`:

```bash
DATABASE_URL=postgres://[USER]:[PASSWORD]@[HOST]/[DATABASE]?sslmode=require
```

## Environment Configuration

Create a `.env` file in `services/api/`:

```bash
# Required
DATABASE_URL=postgres://kridai:kridai_secret@localhost:5432/kridai_ads?sslmode=disable
JWT_SECRET=your-super-secret-jwt-key-min-32-chars

# Optional
PORT=8080
```

### Generate a Secure JWT Secret

```bash
openssl rand -base64 32
```

## Database Schema

The database includes these tables:

| Table | Description |
|-------|-------------|
| `users` | User accounts (admin, advertiser, publisher) |
| `campaigns` | Advertiser campaigns with budgets and targeting |
| `creatives` | Banner assets linked to campaigns |
| `placements` | Publisher inventory |
| `impressions` | Impression events with deduplication |
| `clicks` | Click events |

### Key Features

1. **UUID Primary Keys** - All tables use UUIDs for distributed-friendly IDs
2. **JSONB Targeting** - Flexible targeting rules stored as JSON
3. **Impression Deduplication** - Unique constraint on `dedupe_key` prevents duplicate impressions within 1 second
4. **Atomic Budget Updates** - Safe concurrent spend tracking

## Migrations

### Running Migrations

```bash
# Apply all migrations
make migrate-up

# Rollback one migration
make migrate-down-1

# Rollback all migrations
make migrate-down

# Check current version
make migrate-version
```

### Creating New Migrations

```bash
make migrate-create NAME=add_analytics_table
```

This creates two files:
- `migrations/000002_add_analytics_table.up.sql`
- `migrations/000002_add_analytics_table.down.sql`

Edit these files to add your schema changes.

## Troubleshooting

### Connection Refused

Make sure PostgreSQL is running:

```bash
make db-up
docker ps | grep postgres
```

### Permission Denied

Check your DATABASE_URL credentials match the PostgreSQL user.

### SSL Required Error

For local development, use `sslmode=disable`. For production, use `sslmode=require`.

### Migration Failed

Check the migration version:

```bash
make migrate-version
```

If stuck, force the version:

```bash
make migrate-force VERSION=1
```

## Performance Tips

1. **Connection Pooling** - pgxpool is configured with sensible defaults
2. **Indexes** - Key indexes are created in migrations for query performance
3. **Vacuum** - Run `VACUUM ANALYZE` periodically on high-write tables

## Backup & Recovery

### Backup

```bash
pg_dump -U kridai -d kridai_ads > backup.sql
```

### Restore

```bash
psql -U kridai -d kridai_ads < backup.sql
```
