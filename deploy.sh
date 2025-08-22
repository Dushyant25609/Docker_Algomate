#!/bin/bash

# Docker-Algomate Deployment Script
# This script helps with deploying Algomate in different environments

set -e

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Configuration
APP_NAME="algomate"
GITHUB_REPO="Docker-Algomate"
DEFAULT_BRANCH="main"

# Print functions
print_header() {
    echo -e "${BLUE}============================================${NC}"
    echo -e "${BLUE}  Docker-Algomate Deployment Script${NC}"
    echo -e "${BLUE}============================================${NC}"
    echo ""
}

print_success() {
    echo -e "${GREEN}✅ $1${NC}"
}

print_warning() {
    echo -e "${YELLOW}⚠️  $1${NC}"
}

print_error() {
    echo -e "${RED}❌ $1${NC}"
}

print_info() {
    echo -e "${BLUE}ℹ️  $1${NC}"
}

# Check if command exists
command_exists() {
    command -v "$1" >/dev/null 2>&1
}

# Check prerequisites
check_prerequisites() {
    print_info "Checking prerequisites..."
    
    if ! command_exists docker; then
        print_error "Docker is not installed. Please install Docker first."
        exit 1
    fi
    
    if ! command_exists docker-compose; then
        print_error "Docker Compose is not installed. Please install Docker Compose first."
        exit 1
    fi
    
    if ! command_exists git; then
        print_error "Git is not installed. Please install Git first."
        exit 1
    fi
    
    print_success "All prerequisites are satisfied"
}

# Setup environment
setup_environment() {
    print_info "Setting up environment..."
    
    if [ ! -f .env ]; then
        if [ -f .env.example ]; then
            cp .env.example .env
            print_warning "Created .env file from .env.example"
            print_warning "Please edit .env file with your actual configuration before proceeding"
            
            # Prompt user to edit .env
            read -p "Do you want to edit .env now? (y/n): " -n 1 -r
            echo
            if [[ $REPLY =~ ^[Yy]$ ]]; then
                ${EDITOR:-nano} .env
            fi
        else
            print_error ".env.example file not found"
            exit 1
        fi
    else
        print_success "Environment file already exists"
    fi
}

# Deploy application
deploy() {
    local environment=${1:-production}
    
    print_info "Deploying to $environment environment..."
    
    case $environment in
        "development"|"dev")
            docker-compose -f docker-compose.dev.yml down || true
            docker-compose -f docker-compose.dev.yml up -d --build
            ;;
        "production"|"prod")
            docker-compose down || true
            docker-compose up -d --build
            ;;
        *)
            print_error "Unknown environment: $environment"
            print_info "Supported environments: development, production"
            exit 1
            ;;
    esac
    
    print_success "Deployment to $environment completed"
}

# Health check
health_check() {
    print_info "Performing health check..."
    
    # Wait a bit for services to start
    sleep 10
    
    # Check if containers are running
    if docker-compose ps | grep -q "Up"; then
        print_success "Containers are running"
    else
        print_error "Some containers are not running"
        docker-compose ps
        return 1
    fi
    
    # Check backend health
    if curl -f http://localhost:3000/health >/dev/null 2>&1; then
        print_success "Backend is healthy"
    else
        print_warning "Backend health check failed (this might be normal if still starting)"
    fi
    
    # Check frontend
    if curl -f http://localhost:80 >/dev/null 2>&1; then
        print_success "Frontend is accessible"
    else
        print_warning "Frontend health check failed (this might be normal if still starting)"
    fi
    
    print_info "Health check completed"
}

# Show logs
show_logs() {
    local service=${1:-}
    
    if [ -n "$service" ]; then
        print_info "Showing logs for $service..."
        docker-compose logs -f "$service"
    else
        print_info "Showing logs for all services..."
        docker-compose logs -f
    fi
}

# Cleanup
cleanup() {
    local mode=${1:-soft}
    
    case $mode in
        "soft")
            print_info "Performing soft cleanup..."
            docker-compose down
            print_success "Containers stopped"
            ;;
        "hard")
            print_warning "Performing hard cleanup..."
            docker-compose down -v --remove-orphans
            docker system prune -f
            print_success "Hard cleanup completed"
            ;;
        "nuclear")
            print_error "Performing nuclear cleanup (this will remove EVERYTHING)..."
            read -p "Are you sure? This will remove all containers, images, and volumes! (y/N): " -n 1 -r
            echo
            if [[ $REPLY =~ ^[Yy]$ ]]; then
                docker-compose down -v --rmi all --remove-orphans
                docker system prune -af --volumes
                print_success "Nuclear cleanup completed"
            else
                print_info "Nuclear cleanup cancelled"
            fi
            ;;
        *)
            print_error "Unknown cleanup mode: $mode"
            print_info "Supported modes: soft, hard, nuclear"
            exit 1
            ;;
    esac
}

# Backup database
backup_database() {
    local backup_dir="./backups/$(date +%Y%m%d_%H%M%S)"
    
    print_info "Creating database backup..."
    
    # Create backup directory
    mkdir -p "$backup_dir"
    
    # Create backup
    docker-compose exec -T mongo mongodump --db algomate --out /tmp/backup
    docker-compose cp mongo:/tmp/backup "$backup_dir"
    
    print_success "Database backup created at $backup_dir"
}

# Restore database
restore_database() {
    local backup_path=${1:-}
    
    if [ -z "$backup_path" ]; then
        print_error "Backup path is required"
        print_info "Usage: $0 restore <backup_path>"
        exit 1
    fi
    
    if [ ! -d "$backup_path" ]; then
        print_error "Backup directory does not exist: $backup_path"
        exit 1
    fi
    
    print_warning "This will restore the database from $backup_path"
    read -p "Are you sure? This will overwrite the current database! (y/N): " -n 1 -r
    echo
    
    if [[ $REPLY =~ ^[Yy]$ ]]; then
        print_info "Restoring database..."
        docker-compose cp "$backup_path" mongo:/tmp/restore
        docker-compose exec mongo mongorestore --db algomate --drop /tmp/restore/algomate
        print_success "Database restored successfully"
    else
        print_info "Database restore cancelled"
    fi
}

# Setup git repository
setup_git() {
    local repo_url=${1:-}
    
    if [ -z "$repo_url" ]; then
        print_error "Repository URL is required"
        print_info "Usage: $0 setup-git <repository_url>"
        exit 1
    fi
    
    print_info "Setting up git repository..."
    
    # Initialize if not already a git repository
    if [ ! -d ".git" ]; then
        git init
        print_success "Git repository initialized"
    fi
    
    # Add all files
    git add .
    
    # Create initial commit if no commits exist
    if ! git rev-parse HEAD >/dev/null 2>&1; then
        git commit -m "Initial commit: Docker-Algomate setup"
        print_success "Initial commit created"
    fi
    
    # Add remote origin
    if ! git remote get-url origin >/dev/null 2>&1; then
        git remote add origin "$repo_url"
        print_success "Remote origin added"
    fi
    
    # Push to remote
    git branch -M main
    git push -u origin main
    
    print_success "Repository pushed to $repo_url"
}

# Show usage
show_usage() {
    echo "Usage: $0 <command> [arguments]"
    echo ""
    echo "Commands:"
    echo "  deploy [env]     Deploy application (env: development|production, default: production)"
    echo "  health           Perform health check"
    echo "  logs [service]   Show logs (service: backend|frontend|mongo, default: all)"
    echo "  cleanup [mode]   Cleanup resources (mode: soft|hard|nuclear, default: soft)"
    echo "  backup           Backup database"
    echo "  restore <path>   Restore database from backup"
    echo "  setup-git <url>  Setup git repository and push to remote"
    echo "  help             Show this help message"
    echo ""
    echo "Examples:"
    echo "  $0 deploy production"
    echo "  $0 deploy development"
    echo "  $0 logs backend"
    echo "  $0 cleanup hard"
    echo "  $0 backup"
    echo "  $0 restore ./backups/20231201_120000"
    echo "  $0 setup-git https://github.com/username/Docker-Algomate.git"
}

# Main function
main() {
    print_header
    
    # Check prerequisites
    check_prerequisites
    
    # Parse command
    case ${1:-help} in
        "deploy")
            setup_environment
            deploy "${2:-production}"
            health_check
            ;;
        "health")
            health_check
            ;;
        "logs")
            show_logs "${2:-}"
            ;;
        "cleanup")
            cleanup "${2:-soft}"
            ;;
        "backup")
            backup_database
            ;;
        "restore")
            restore_database "$2"
            ;;
        "setup-git")
            setup_git "$2"
            ;;
        "help"|"--help"|"-h")
            show_usage
            ;;
        *)
            print_error "Unknown command: $1"
            echo ""
            show_usage
            exit 1
            ;;
    esac
}

# Run main function with all arguments
main "$@"
