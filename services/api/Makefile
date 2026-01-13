# KridAI Ads Backend Makefile
# PostgreSQL + sqlc + golang-migrate

# Configuration
DOCKER_COMPOSE := docker-compose
MIGRATE := migrate
DATABASE_URL ?= postgres://kridai:kridai_secret@localhost:5432/kridai_ads?sslmode=disable

.PHONY: help
help: ## Show this help
	@grep -E '^[a-zA-Z_-]+:.*?## .*$$' $(MAKEFILE_LIST) | sort | awk 'BEGIN {FS = ":.*?## "}; {printf "\033[36m%-20s\033[0m %s\n", $$1, $$2}'

# ============================================================================
# Database Commands
# ============================================================================

.PHONY: db-up
db-up: ## Start PostgreSQL container
	$(DOCKER_COMPOSE) up -d postgres
	@echo "Waiting for PostgreSQL to be ready..."
	@sleep 3
	@echo "PostgreSQL is running on localhost:5432"

.PHONY: db-down
db-down: ## Stop PostgreSQL container
	$(DOCKER_COMPOSE) down

.PHONY: db-reset
db-reset: db-down db-up migrate-up ## Reset database (stop, start, migrate)

.PHONY: db-logs
db-logs: ## Show PostgreSQL logs
	$(DOCKER_COMPOSE) logs -f postgres

.PHONY: db-shell
db-shell: ## Open PostgreSQL shell
	docker exec -it kridai-postgres psql -U kridai -d kridai_ads

# ============================================================================
# Migration Commands
# ============================================================================

.PHONY: migrate-up
migrate-up: ## Run all up migrations
	$(MIGRATE) -path ./migrations -database "$(DATABASE_URL)" up

.PHONY: migrate-down
migrate-down: ## Run all down migrations
	$(MIGRATE) -path ./migrations -database "$(DATABASE_URL)" down

.PHONY: migrate-down-1
migrate-down-1: ## Rollback one migration
	$(MIGRATE) -path ./migrations -database "$(DATABASE_URL)" down 1

.PHONY: migrate-force
migrate-force: ## Force migration version (use: make migrate-force VERSION=1)
	$(MIGRATE) -path ./migrations -database "$(DATABASE_URL)" force $(VERSION)

.PHONY: migrate-version
migrate-version: ## Show current migration version
	$(MIGRATE) -path ./migrations -database "$(DATABASE_URL)" version

.PHONY: migrate-create
migrate-create: ## Create a new migration (use: make migrate-create NAME=add_users)
	$(MIGRATE) create -ext sql -dir ./migrations -seq $(NAME)

# ============================================================================
# SQLC Commands
# ============================================================================

.PHONY: sqlc-gen
sqlc-gen: ## Generate sqlc code from queries
	sqlc generate

.PHONY: sqlc-verify
sqlc-verify: ## Verify sqlc configuration
	sqlc compile

.PHONY: sqlc-clean
sqlc-clean: ## Clean generated sqlc code
	rm -rf internal/db/sqlc/*.go

# ============================================================================
# Development Commands
# ============================================================================

.PHONY: run
run: ## Run the API server
	go run cmd/server/main.go

.PHONY: run-dev
run-dev: ## Run with hot reload (requires air)
	air

.PHONY: build
build: ## Build the API binary
	go build -o bin/api cmd/server/main.go

.PHONY: test
test: ## Run tests
	go test -v ./...

.PHONY: test-coverage
test-coverage: ## Run tests with coverage
	go test -v -coverprofile=coverage.out ./...
	go tool cover -html=coverage.out -o coverage.html

.PHONY: lint
lint: ## Run linter
	golangci-lint run

.PHONY: fmt
fmt: ## Format code
	go fmt ./...

.PHONY: tidy
tidy: ## Tidy go modules
	go mod tidy

# ============================================================================
# Installation Commands
# ============================================================================

.PHONY: install-tools
install-tools: ## Install development tools
	@echo "Installing golang-migrate..."
	go install -tags 'postgres' github.com/golang-migrate/migrate/v4/cmd/migrate@latest
	@echo "Installing sqlc..."
	go install github.com/sqlc-dev/sqlc/cmd/sqlc@latest
	@echo "Installing golangci-lint..."
	go install github.com/golangci/golangci-lint/cmd/golangci-lint@latest
	@echo "Installing air (hot reload)..."
	go install github.com/air-verse/air@latest
	@echo "All tools installed!"

.PHONY: install-deps
install-deps: ## Install Go dependencies
	go mod download

# ============================================================================
# Full Setup Commands
# ============================================================================

.PHONY: setup
setup: install-deps db-up migrate-up ## Complete setup (deps, db, migrations)
	@echo "Setup complete! Run 'make run' to start the server."

.PHONY: dev
dev: db-up migrate-up run ## Start db, run migrations, then run server

# ============================================================================
# Cleanup Commands
# ============================================================================

.PHONY: clean
clean: ## Clean build artifacts
	rm -rf bin/
	rm -f coverage.out coverage.html

.PHONY: clean-all
clean-all: clean db-down ## Clean everything including Docker volumes
	$(DOCKER_COMPOSE) down -v
