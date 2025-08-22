# Docker-Algomate Makefile
# Easy commands for managing the Algomate application

# Default help target
.DEFAULT_GOAL := help

# Colors for terminal output
GREEN := \033[32m
YELLOW := \033[33m
RED := \033[31m
RESET := \033[0m

# Application configuration
APP_NAME := algomate
COMPOSE_FILE := docker-compose.yml
DEV_COMPOSE_FILE := docker-compose.dev.yml

.PHONY: help build up down restart logs clean install dev prod health status

help: ## Show this help message
	@echo "$(GREEN)Docker-Algomate Management Commands$(RESET)"
	@echo ""
	@awk 'BEGIN {FS = ":.*?## "} /^[a-zA-Z_-]+:.*?## / {printf "$(YELLOW)%-15s$(RESET) %s\n", $$1, $$2}' $(MAKEFILE_LIST)

# 🏗️ Build Commands
build: ## Build all Docker images
	@echo "$(GREEN)Building Docker images...$(RESET)"
	docker-compose build

build-no-cache: ## Build all Docker images without cache
	@echo "$(GREEN)Building Docker images without cache...$(RESET)"
	docker-compose build --no-cache

rebuild: ## Rebuild all services
	@echo "$(GREEN)Rebuilding all services...$(RESET)"
	docker-compose down
	docker-compose build --no-cache
	docker-compose up -d

# 🚀 Application Commands
up: ## Start all services in detached mode
	@echo "$(GREEN)Starting all services...$(RESET)"
	docker-compose up -d

down: ## Stop and remove all containers
	@echo "$(YELLOW)Stopping all services...$(RESET)"
	docker-compose down

restart: ## Restart all services
	@echo "$(YELLOW)Restarting all services...$(RESET)"
	docker-compose restart

stop: ## Stop all services without removing containers
	@echo "$(YELLOW)Stopping all services...$(RESET)"
	docker-compose stop

start: ## Start existing containers
	@echo "$(GREEN)Starting existing containers...$(RESET)"
	docker-compose start

# 📊 Monitoring Commands
logs: ## Show logs for all services
	docker-compose logs -f

logs-backend: ## Show backend logs
	docker-compose logs -f backend

logs-frontend: ## Show frontend logs
	docker-compose logs -f frontend

logs-mongo: ## Show MongoDB logs
	docker-compose logs -f mongo

status: ## Show status of all containers
	@echo "$(GREEN)Container Status:$(RESET)"
	docker-compose ps

health: ## Check health of all services
	@echo "$(GREEN)Health Check:$(RESET)"
	@docker-compose ps --format "table {{.Name}}\t{{.Status}}\t{{.Ports}}"

# 🛠️ Development Commands
dev: ## Start development environment
	@echo "$(GREEN)Starting development environment...$(RESET)"
	docker-compose -f $(DEV_COMPOSE_FILE) up -d

dev-down: ## Stop development environment
	@echo "$(YELLOW)Stopping development environment...$(RESET)"
	docker-compose -f $(DEV_COMPOSE_FILE) down

dev-logs: ## Show development logs
	docker-compose -f $(DEV_COMPOSE_FILE) logs -f

# 🗄️ Database Commands
db-shell: ## Connect to MongoDB shell
	@echo "$(GREEN)Connecting to MongoDB shell...$(RESET)"
	docker-compose exec mongo mongosh

db-backup: ## Backup database
	@echo "$(GREEN)Creating database backup...$(RESET)"
	docker-compose exec mongo mongodump --db algomate --out /tmp/backup
	docker-compose cp mongo:/tmp/backup ./backups/$(shell date +%Y%m%d_%H%M%S)

db-restore: ## Restore database (requires BACKUP_DIR variable)
	@echo "$(GREEN)Restoring database from $(BACKUP_DIR)...$(RESET)"
	docker-compose cp $(BACKUP_DIR) mongo:/tmp/restore
	docker-compose exec mongo mongorestore /tmp/restore

# 🧹 Cleanup Commands
clean: ## Remove all containers, networks, and volumes
	@echo "$(RED)Cleaning up all containers, networks, and volumes...$(RESET)"
	docker-compose down -v --remove-orphans

clean-images: ## Remove all Algomate images
	@echo "$(RED)Removing all Algomate images...$(RESET)"
	docker images | grep $(APP_NAME) | awk '{print $$3}' | xargs -r docker rmi -f

clean-all: ## Complete cleanup (containers, networks, volumes, images)
	@echo "$(RED)Complete cleanup...$(RESET)"
	docker-compose down -v --rmi all --remove-orphans

prune: ## Remove unused Docker resources
	@echo "$(YELLOW)Pruning unused Docker resources...$(RESET)"
	docker system prune -f

# 📦 Installation Commands
install: ## Install dependencies and setup environment
	@echo "$(GREEN)Setting up environment...$(RESET)"
	@if [ ! -f .env ]; then cp .env.example .env; echo "$(YELLOW)Created .env file from example. Please edit it with your configuration.$(RESET)"; fi
	@echo "$(GREEN)Environment setup complete!$(RESET)"

# 🚢 Production Commands
prod: ## Deploy production environment
	@echo "$(GREEN)Deploying production environment...$(RESET)"
	@if [ ! -f .env ]; then echo "$(RED)Error: .env file not found. Run 'make install' first.$(RESET)"; exit 1; fi
	docker-compose up -d --build

prod-update: ## Update production deployment
	@echo "$(GREEN)Updating production deployment...$(RESET)"
	git pull
	docker-compose pull
	docker-compose up -d --build

# 🧪 Testing Commands
test: ## Run tests in containers
	@echo "$(GREEN)Running tests...$(RESET)"
	docker-compose exec backend npm test
	docker-compose exec frontend npm test

lint: ## Run linting
	@echo "$(GREEN)Running linting...$(RESET)"
	docker-compose exec backend npm run lint
	docker-compose exec frontend npm run lint

# 📈 Utility Commands
shell-backend: ## Access backend container shell
	docker-compose exec backend sh

shell-frontend: ## Access frontend container shell
	docker-compose exec frontend sh

shell-mongo: ## Access MongoDB container shell
	docker-compose exec mongo sh

ps: ## Show running containers
	docker-compose ps

top: ## Show container resource usage
	docker stats $(shell docker-compose ps -q)

# 🔄 Git Commands (for repository management)
init-repo: ## Initialize git repository and create first commit
	@echo "$(GREEN)Initializing git repository...$(RESET)"
	git add .
	git commit -m "Initial commit: Docker-Algomate setup"

push-repo: ## Push to remote repository (requires REPO_URL)
	@echo "$(GREEN)Pushing to remote repository...$(RESET)"
	@if [ -z "$(REPO_URL)" ]; then echo "$(RED)Error: REPO_URL not specified. Use: make push-repo REPO_URL=<url>$(RESET)"; exit 1; fi
	git remote add origin $(REPO_URL)
	git branch -M main
	git push -u origin main

# 🆘 Emergency Commands
emergency-stop: ## Emergency stop all containers
	@echo "$(RED)Emergency stop of all containers...$(RESET)"
	docker stop $(shell docker ps -aq) || true

emergency-clean: ## Emergency cleanup of everything
	@echo "$(RED)Emergency cleanup of all Docker resources...$(RESET)"
	docker stop $(shell docker ps -aq) || true
	docker rm $(shell docker ps -aq) || true
	docker system prune -af || true
