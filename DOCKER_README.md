# Docker Setup for Algomate

This project uses Docker Compose to orchestrate multiple services including MongoDB, backend API, and frontend application.

## Quick Start

### Prerequisites
- Docker and Docker Compose installed
- Node.js 18+ (for local development)

### Production Setup

1. **Clone and setup environment:**
   ```bash
   cp .env.example .env
   # Edit .env with your actual values
   ```

2. **Start all services:**
   ```bash
   docker-compose up -d
   ```

3. **Access the application:**
   - Frontend: http://localhost
   - Backend API: http://localhost:3000
   - MongoDB Express: http://localhost:8081 (admin/admin123)

### Development Setup

1. **Start development services with hot reload:**
   ```bash
   docker-compose -f docker-compose.dev.yml up -d
   ```

2. **Access development services:**
   - Frontend: http://localhost:5173
   - Backend API: http://localhost:3000
   - MongoDB Express: http://localhost:8081

## Services

### MongoDB Database
- **Image:** mongo:7.0
- **Port:** 27017
- **Persistence:** Volume `mongodb_data` for data persistence
- **Credentials:** admin/password123 (change in production)

### Backend API
- **Build:** ./backend/Dockerfile
- **Port:** 3000
- **Dependencies:** MongoDB
- **Health Check:** HTTP check on /health endpoint

### Frontend
- **Build:** ./frontend/Dockerfile
- **Port:** 80 (production) / 5173 (development)
- **Dependencies:** Backend API

### MongoDB Express (Optional)
- **Image:** mongo-express:1.0.2-20
- **Port:** 8081
- **Credentials:** admin/admin123
- **Profile:** admin (production only)

## Docker Commands

### Basic Operations
```bash
# Start all services
docker-compose up -d

# Stop all services
docker-compose down

# View logs
docker-compose logs -f [service-name]

# Rebuild services
docker-compose build

# Start with rebuild
docker-compose up -d --build
```

### Development Commands
```bash
# Start development environment
docker-compose -f docker-compose.dev.yml up -d

# Stop development environment
docker-compose -f docker-compose.dev.yml down

# View development logs
docker-compose -f docker-compose.dev.yml logs -f
```

### Database Operations
```bash
# Access MongoDB shell
docker exec -it algomate-mongodb mongosh -u admin -p password123

# Backup database
docker exec algomate-mongodb mongodump --out /backup --authenticationDatabase admin -u admin -p password123

# Restore database
docker exec -i algomate-mongodb mongorestore /backup --authenticationDatabase admin -u admin -p password123
```

## Data Persistence

### Volumes
- `mongodb_data`: MongoDB data files
- `mongodb_config`: MongoDB configuration files
- `./backend/logs`: Application logs
- `./backend/uploads`: File uploads (if applicable)

### Backup Strategy
```bash
# Create backup
docker-compose exec mongodb mongodump --out /data/backup --authenticationDatabase admin -u admin -p password123

# Copy backup to host
docker cp algomate-mongodb:/data/backup ./mongodb-backup-$(date +%Y%m%d)
```

## Environment Variables

### Required Variables
- `DATABASE_URL`: MongoDB connection string
- `JWT_SECRET`: JWT signing secret
- `SESSION_SECRET`: Session signing secret

### OAuth Variables (Optional)
- `GITHUB_CLIENT_ID` & `GITHUB_CLIENT_SECRET`
- `GOOGLE_CLIENT_ID` & `GOOGLE_CLIENT_SECRET`

### Development Variables
- `NODE_ENV`: Set to 'development' for dev mode
- `VITE_API_URL`: Frontend API endpoint

## Health Checks

All services include health checks:
- **MongoDB:** MongoDB ping command
- **Backend:** HTTP GET /health
- **Frontend:** HTTP GET /

## Troubleshooting

### Common Issues

1. **MongoDB connection fails:**
   ```bash
   # Check MongoDB logs
   docker-compose logs mongodb
   
   # Verify MongoDB is healthy
   docker-compose ps
   ```

2. **Backend fails to start:**
   ```bash
   # Check backend logs
   docker-compose logs backend
   
   # Verify DATABASE_URL is correct
   ```

3. **Frontend can't reach backend:**
   ```bash
   # Check if backend is running
   curl http://localhost:3000/health
   
   # Verify VITE_API_URL in frontend environment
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

## Production Considerations

1. **Security:**
   - Change default passwords
   - Use strong JWT and session secrets
   - Enable MongoDB authentication
   - Use HTTPS in production

2. **Performance:**
   - Configure MongoDB replica set for high availability
   - Use Redis for session storage
   - Implement proper logging and monitoring

3. **Scaling:**
   - Use Docker Swarm or Kubernetes for orchestration
   - Implement load balancing for multiple backend instances
   - Use external managed MongoDB service

## Development Workflow

1. **Code Changes:**
   - Backend: Changes in `./backend/src` trigger hot reload
   - Frontend: Changes in `./frontend/src` trigger hot reload

2. **Database Changes:**
   - Prisma schema changes require migration
   - Use `docker-compose exec backend npx prisma generate`

3. **Debugging:**
   - Backend debug port: 9229 (development mode)
   - Use VS Code Docker extension for container debugging
