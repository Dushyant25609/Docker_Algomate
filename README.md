# 🚀 Docker-Algomate

A fully containerized full-stack application for competitive programming tracking and analysis.

## 📋 Overview

Algomate is a comprehensive platform that helps developers track their coding journey across multiple platforms like LeetCode, CodeForces, and GitHub. This repository contains the complete Docker setup for easy deployment.

## 🏗️ Architecture

- **Frontend**: React + TypeScript + Vite + Tailwind CSS
- **Backend**: Node.js + Express + TypeScript
- **Database**: MongoDB
- **Containerization**: Docker + Docker Compose
- **Reverse Proxy**: Nginx (for frontend)

## 🚀 Quick Start

### Prerequisites

- Docker 20.10+
- Docker Compose 2.0+
- Git

### 1. Clone the Repository

```bash
git clone https://github.com/yourusername/Docker-Algomate.git
cd Docker-Algomate
```

### 2. Environment Setup

```bash
# Copy environment template
cp .env.example .env

# Edit the .env file with your configuration
nano .env
```

### 3. Run the Application

```bash
# Start all services
docker-compose up -d

# View logs
docker-compose logs -f

# Stop services
docker-compose down
```

## 🔧 Configuration

### Environment Variables

Create a `.env` file in the root directory:

```env
# Application
NODE_ENV=production
PORT=3000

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

# Frontend URL
FRONTEND_URL=http://localhost:80

# API Configuration
VITE_API_URL=http://localhost:3000
```

## 📦 Services

| Service    | Port | Description                    |
|------------|------|--------------------------------|
| Frontend   | 80   | React application (Nginx)      |
| Backend    | 3000 | Node.js API server             |
| MongoDB    | 27017| Database (internal network)    |

## 🛠️ Development

### Local Development Setup

```bash
# Start development environment
docker-compose -f docker-compose.dev.yml up -d

# Install dependencies locally (optional)
cd frontend && npm install
cd ../backend && npm install

# Run in development mode
npm run dev
```

### Building Images

```bash
# Build all images
docker-compose build

# Build specific service
docker-compose build frontend
docker-compose build backend

# Build with no cache
docker-compose build --no-cache
```

## 📊 Health Checks

The application includes health checks for all services:

```bash
# Check service health
docker-compose ps

# View detailed health status
docker inspect $(docker-compose ps -q frontend) | grep Health -A 10
```

## 🔍 Monitoring & Logs

```bash
# View logs for all services
docker-compose logs

# Follow logs for specific service
docker-compose logs -f backend

# View last 100 lines
docker-compose logs --tail=100

# Monitor resource usage
docker stats
```

## 🚢 Deployment

### Production Deployment

1. **Server Setup**:
   ```bash
   # On your production server
   git clone https://github.com/yourusername/Docker-Algomate.git
   cd Docker-Algomate
   ```

2. **Configure Environment**:
   ```bash
   cp .env.example .env
   # Edit .env with production values
   ```

3. **Deploy**:
   ```bash
   docker-compose up -d
   ```

### Using Docker Hub

```bash
# Tag images
docker tag docker-algomate_frontend:latest yourusername/algomate-frontend:latest
docker tag docker-algomate_backend:latest yourusername/algomate-backend:latest

# Push to Docker Hub
docker push yourusername/algomate-frontend:latest
docker push yourusername/algomate-backend:latest
```

## 🔧 Troubleshooting

### Common Issues

1. **Port conflicts**:
   ```bash
   # Check what's using port 80
   sudo lsof -i :80
   
   # Change ports in docker-compose.yml if needed
   ```

2. **Permission issues**:
   ```bash
   # Fix permission issues
   sudo chown -R $USER:$USER .
   ```

3. **Database connection issues**:
   ```bash
   # Check MongoDB container
   docker-compose logs mongo
   
   # Connect to MongoDB directly
   docker-compose exec mongo mongosh
   ```

### Reset Everything

```bash
# Stop and remove all containers, networks, and volumes
docker-compose down -v --remove-orphans

# Remove all images
docker-compose down --rmi all

# Start fresh
docker-compose up -d --build
```

## 📝 API Documentation

Once running, access the API documentation at:
- Swagger UI: `http://localhost:3000/api-docs`
- API Health: `http://localhost:3000/health`

## 🌟 Features

- **Multi-platform Integration**: LeetCode, CodeForces, GitHub
- **Real-time Analytics**: Progress tracking and visualization
- **Social Features**: Friend leaderboards and comparisons
- **Custom Avatars**: Level-based avatar system
- **Responsive Design**: Mobile-first approach
- **Docker Ready**: One-command deployment

## 🤝 Contributing

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- [LeetCode API](https://leetcode.com/) for coding problem data
- [GitHub API](https://docs.github.com/en/rest) for repository information
- [Docker](https://www.docker.com/) for containerization platform

## 📞 Support

For support, email support@algomate.com or create an issue on GitHub.

---

Made with ❤️ by the Algomate team
