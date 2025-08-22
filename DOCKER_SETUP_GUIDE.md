# 🐳 Docker Setup Guide

This guide will help you set up and run Docker-Algomate in different environments.

## 📋 Table of Contents

- [Prerequisites](#prerequisites)
- [Quick Start](#quick-start)
- [Environment Configuration](#environment-configuration)
- [Development Setup](#development-setup)
- [Production Deployment](#production-deployment)
- [Database Management](#database-management)
- [Monitoring & Debugging](#monitoring--debugging)
- [Troubleshooting](#troubleshooting)

## 🔧 Prerequisites

Before you begin, ensure you have the following installed:

- **Docker**: Version 20.10 or higher
- **Docker Compose**: Version 2.0 or higher
- **Git**: For cloning the repository
- **Make**: For using the Makefile commands (optional but recommended)

### Installing Docker

#### macOS
```bash
# Using Homebrew
brew install --cask docker

# Or download Docker Desktop from https://www.docker.com/products/docker-desktop
```

#### Ubuntu/Debian
```bash
# Update package index
sudo apt-get update

# Install Docker
sudo apt-get install docker.io docker-compose

# Add user to docker group
sudo usermod -aG docker $USER

# Log out and back in for group changes to take effect
```

#### Windows
Download and install Docker Desktop from [https://www.docker.com/products/docker-desktop](https://www.docker.com/products/docker-desktop)

## 🚀 Quick Start

### 1. Clone the Repository

```bash
git clone https://github.com/yourusername/Docker-Algomate.git
cd Docker-Algomate
```

### 2. Setup Environment

```bash
# Copy environment template
cp .env.example .env

# Edit the environment file with your configuration
nano .env  # or use your preferred editor
```

### 3. Deploy the Application

#### Using the deployment script (Recommended)
```bash
# Make the script executable
chmod +x deploy.sh

# Deploy to production
./deploy.sh deploy production

# Or deploy to development
./deploy.sh deploy development
```

#### Using Make commands
```bash
# Setup environment and deploy
make install
make prod

# Or for development
make dev
```

#### Using Docker Compose directly
```bash
# Start all services
docker-compose up -d

# View logs
docker-compose logs -f
```

### 4. Access the Application

- **Frontend**: http://localhost:80
- **Backend API**: http://localhost:3000
- **API Documentation**: http://localhost:3000/api-docs

## ⚙️ Environment Configuration

### Required Environment Variables

Edit the `.env` file with the following required variables:

```env
# Database
MONGODB_URI=mongodb://mongo:27017/algomate
MONGODB_DB_NAME=algomate

# Authentication
JWT_SECRET=your-super-secret-jwt-key
SESSION_SECRET=your-session-secret

# OAuth - GitHub
GITHUB_CLIENT_ID=your-github-client-id
GITHUB_CLIENT_SECRET=your-github-client-secret

# OAuth - Google
GOOGLE_CLIENT_ID=your-google-client-id
GOOGLE_CLIENT_SECRET=your-google-client-secret

# Application URLs
FRONTEND_URL=http://localhost:80
VITE_API_URL=http://localhost:3000
```

### Setting up OAuth Applications

#### GitHub OAuth
1. Go to [GitHub Developer Settings](https://github.com/settings/developers)
2. Click "New OAuth App"
3. Fill in the application details:
   - **Application name**: Algomate
   - **Homepage URL**: http://localhost:80
   - **Authorization callback URL**: http://localhost:3000/auth/github/callback
4. Copy the Client ID and Client Secret to your `.env` file

#### Google OAuth
1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Create a new project or select an existing one
3. Enable the Google+ API
4. Go to "Credentials" → "Create Credentials" → "OAuth 2.0 Client IDs"
5. Configure the OAuth consent screen
6. Create OAuth 2.0 Client ID:
   - **Application type**: Web application
   - **Authorized redirect URIs**: http://localhost:3000/auth/google/callback
7. Copy the Client ID and Client Secret to your `.env` file

## 🛠️ Development Setup

### Starting Development Environment

```bash
# Using deployment script
./deploy.sh deploy development

# Using Make
make dev

# Using Docker Compose
docker-compose -f docker-compose.dev.yml up -d
```

### Development Features

The development environment includes:
- **Hot reloading** for both frontend and backend
- **Volume mounting** for live code changes
- **Debug mode** enabled
- **Detailed logging**

### Local Development without Docker

If you prefer to run some services locally:

```bash
# Start only MongoDB with Docker
docker-compose up -d mongo

# Install dependencies locally
cd backend && npm install
cd ../frontend && npm install

# Run backend locally
cd backend && npm run dev

# Run frontend locally (in another terminal)
cd frontend && npm run dev
```

## 🚢 Production Deployment

### Server Requirements

- **Minimum**: 2 CPU cores, 4GB RAM, 20GB storage
- **Recommended**: 4 CPU cores, 8GB RAM, 50GB storage
- **Operating System**: Ubuntu 20.04 LTS or similar

### Deployment Steps

1. **Server Setup**:
   ```bash
   # Update system
   sudo apt update && sudo apt upgrade -y
   
   # Install Docker and Docker Compose
   sudo apt install docker.io docker-compose -y
   
   # Start Docker service
   sudo systemctl start docker
   sudo systemctl enable docker
   
   # Add user to docker group
   sudo usermod -aG docker $USER
   ```

2. **Application Deployment**:
   ```bash
   # Clone repository
   git clone https://github.com/yourusername/Docker-Algomate.git
   cd Docker-Algomate
   
   # Setup production environment
   cp .env.example .env
   # Edit .env with production values
   
   # Deploy
   ./deploy.sh deploy production
   ```

3. **Setup Domain and SSL** (Optional):
   ```bash
   # Install nginx
   sudo apt install nginx certbot python3-certbot-nginx -y
   
   # Configure nginx reverse proxy
   sudo nano /etc/nginx/sites-available/algomate
   
   # Enable site
   sudo ln -s /etc/nginx/sites-available/algomate /etc/nginx/sites-enabled/
   sudo nginx -t && sudo systemctl reload nginx
   
   # Setup SSL with Let's Encrypt
   sudo certbot --nginx -d your-domain.com
   ```

### Production Environment Variables

For production, update the following in your `.env` file:

```env
NODE_ENV=production
FRONTEND_URL=https://your-domain.com
VITE_API_URL=https://api.your-domain.com

# Use strong, unique secrets
JWT_SECRET=your-very-strong-jwt-secret
SESSION_SECRET=your-very-strong-session-secret

# Production database with authentication
MONGODB_URI=mongodb://username:password@mongo:27017/algomate?authSource=admin
```

## 🗄️ Database Management

### Backup Database

```bash
# Using deployment script
./deploy.sh backup

# Using Make
make db-backup

# Using Docker Compose directly
docker-compose exec mongo mongodump --db algomate --out /tmp/backup
docker-compose cp mongo:/tmp/backup ./backups/$(date +%Y%m%d_%H%M%S)
```

### Restore Database

```bash
# Using deployment script
./deploy.sh restore ./backups/20231201_120000

# Using Make
make db-restore BACKUP_DIR=./backups/20231201_120000

# Using Docker Compose directly
docker-compose cp ./backups/20231201_120000 mongo:/tmp/restore
docker-compose exec mongo mongorestore --db algomate --drop /tmp/restore/algomate
```

### Database Shell Access

```bash
# Using deployment script
./deploy.sh logs mongo

# Using Make
make db-shell

# Using Docker Compose directly
docker-compose exec mongo mongosh
```

## 📊 Monitoring & Debugging

### Viewing Logs

```bash
# All services
docker-compose logs -f

# Specific service
docker-compose logs -f backend
docker-compose logs -f frontend
docker-compose logs -f mongo

# Last 100 lines
docker-compose logs --tail=100

# Using Make
make logs
make logs-backend
make logs-frontend
make logs-mongo
```

### Health Checks

```bash
# Using deployment script
./deploy.sh health

# Using Make
make health

# Manual health checks
curl http://localhost:3000/health
curl http://localhost:80

# Check container status
docker-compose ps
```

### Resource Monitoring

```bash
# Monitor resource usage
docker stats

# Show container information
docker-compose ps

# Using Make
make top
make status
```

## 🔧 Troubleshooting

### Common Issues

#### 1. Port Already in Use

**Error**: `Port 80 is already allocated` or `Port 3000 is already allocated`

**Solution**:
```bash
# Check what's using the port
sudo lsof -i :80
sudo lsof -i :3000

# Kill the process using the port
sudo kill -9 <PID>

# Or change ports in docker-compose.yml
```

#### 2. Database Connection Issues

**Error**: `MongoError: Authentication failed`

**Solution**:
```bash
# Check MongoDB logs
docker-compose logs mongo

# Verify environment variables
cat .env | grep MONGODB

# Restart MongoDB container
docker-compose restart mongo
```

#### 3. Permission Issues

**Error**: `Permission denied` or `EACCES` errors

**Solution**:
```bash
# Fix file permissions
sudo chown -R $USER:$USER .

# Add user to docker group
sudo usermod -aG docker $USER

# Log out and back in
```

#### 4. Out of Disk Space

**Error**: `No space left on device`

**Solution**:
```bash
# Clean up Docker resources
docker system prune -af

# Remove unused volumes
docker volume prune -f

# Clean up using Make
make clean-all
```

#### 5. Build Failures

**Error**: Build fails during `npm install` or `docker build`

**Solution**:
```bash
# Clear Docker build cache
docker builder prune -af

# Rebuild without cache
docker-compose build --no-cache

# Using Make
make build-no-cache
```

### Debugging Commands

```bash
# Enter container shell
docker-compose exec backend sh
docker-compose exec frontend sh
docker-compose exec mongo sh

# View container details
docker inspect <container_name>

# Check container networks
docker network ls
docker network inspect docker-algomate_algomate-network

# View container processes
docker-compose top
```

### Reset Everything

If you need to start completely fresh:

```bash
# Using deployment script
./deploy.sh cleanup nuclear

# Using Make
make clean-all

# Manual cleanup
docker-compose down -v --rmi all --remove-orphans
docker system prune -af --volumes
```

## 📞 Getting Help

If you encounter issues not covered in this guide:

1. **Check the logs**: Use `docker-compose logs -f` to see what's happening
2. **Verify environment**: Ensure your `.env` file is properly configured
3. **Check system resources**: Make sure you have enough disk space and memory
4. **Search existing issues**: Look for similar problems in the GitHub issues
5. **Create a new issue**: If you can't find a solution, create a detailed issue report

## 📝 Additional Resources

- [Docker Documentation](https://docs.docker.com/)
- [Docker Compose Documentation](https://docs.docker.com/compose/)
- [MongoDB Documentation](https://docs.mongodb.com/)
- [Node.js Best Practices](https://github.com/goldbergyoni/nodebestpractices)
- [React Documentation](https://reactjs.org/docs/)

---

Happy coding! 🚀
