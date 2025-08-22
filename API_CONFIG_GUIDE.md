# AlgoMate API Configuration Guide

## 🎯 Overview
This guide explains how the AlgoMate frontend dynamically connects to different backend APIs based on the environment.

## 🔧 Environment Configurations

### 1. **Development Mode (localhost backend)**
```bash
# Use this when running backend locally
./dev.sh frontend-only
```
- **Frontend**: Runs in Docker container on `http://localhost:5173`
- **Backend**: Your local backend on `http://localhost:3000`
- **Connection**: Container connects via `host.docker.internal:3000`

### 2. **Full Stack Development**
```bash
# Use this for complete containerized development
./dev.sh full-stack
```
- **Frontend**: Docker container on `http://localhost:5173`
- **Backend**: Docker container on `http://localhost:3000`
- **Connection**: Container-to-container via `algomate-backend-dev:3000`

### 3. **Production**
- **Frontend**: `https://algomate.kroww.com`
- **Backend**: `https://api.algomate.kroww.com`

## 📁 Environment Files

### `.env.development` (localhost development)
```env
VITE_API_URL=http://localhost:3000
VITE_CLIENT_URL=http://localhost:5173
VITE_NODE_ENV=development
VITE_DEBUG=true
```

### `.env.local` (container development)
```env
VITE_API_URL=http://host.docker.internal:3000
VITE_CLIENT_URL=http://localhost:5173
VITE_NODE_ENV=development
VITE_DEBUG=true
```

### `.env.production` (production deployment)
```env
VITE_API_URL=https://api.algomate.kroww.com
VITE_CLIENT_URL=https://algomate.kroww.com
VITE_NODE_ENV=production
VITE_DEBUG=false
```

## 🚀 Quick Commands

| Command | Description |
|---------|-------------|
| `./dev.sh frontend-only` | Frontend container + localhost backend |
| `./dev.sh full-stack` | Both frontend and backend in containers |
| `./dev.sh backend-only` | Only backend container |
| `./dev.sh stop` | Stop all containers |
| `./dev.sh status` | Check container status |
| `./dev.sh logs` | View logs |
| `./check-config.sh` | Test API connectivity |

## 🔍 How API URL Resolution Works

The frontend automatically detects the environment:

1. **Container with `host.docker.internal`** → Local environment
2. **Contains `localhost`** → Development environment  
3. **Everything else** → Production environment

```typescript
// Automatic detection in apiEnvironment.ts
if (viteApiUrl?.includes('host.docker.internal')) {
  return { name: 'local', apiUrl: viteApiUrl, ... };
}
if (isDev || viteApiUrl?.includes('localhost')) {
  return { name: 'development', apiUrl: viteApiUrl || 'http://localhost:3000', ... };
}
return { name: 'production', apiUrl: 'https://api.algomate.kroww.com', ... };
```

## 🐛 Debugging

Enable debug mode to see API configuration:
```typescript
// Check browser console for:
🔧 API Environment Configuration
Environment: development
API URL: http://localhost:3000
Client URL: http://localhost:5173
Debug Mode: true
```

## 🔧 Manual Override

You can manually set the API URL in any environment:
```bash
# For localhost backend
export VITE_API_URL=http://localhost:3000

# For production backend
export VITE_API_URL=https://api.algomate.kroww.com
```

## ⚠️ Troubleshooting

### Frontend can't connect to localhost backend:
1. Make sure backend is running: `curl http://localhost:3000/health`
2. Check Docker can reach host: `docker run --rm alpine ping host.docker.internal`
3. Verify environment variables: Check browser console for API config logs

### CORS Issues:
Make sure your backend allows the frontend origin:
- Development: `http://localhost:5173`
- Production: `https://algomate.kroww.com`
