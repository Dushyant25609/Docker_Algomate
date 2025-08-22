#!/bin/bash

# AlgoMate API Configuration Helper

echo "🔧 AlgoMate API Configuration Helper"
echo "=================================="
echo ""

# Function to test API connectivity
test_api() {
    local url=$1
    local name=$2
    echo "Testing $name API connectivity..."
    
    if curl -s --connect-timeout 5 "$url/health" > /dev/null 2>&1; then
        echo "✅ $name API is reachable at: $url"
        return 0
    else
        echo "❌ $name API is NOT reachable at: $url"
        return 1
    fi
}

echo "📋 Current Configuration:"
echo ""

# Check if running in Docker
if [ -f /.dockerenv ]; then
    echo "🐳 Running inside Docker container"
else
    echo "💻 Running on host machine"
fi

echo ""
echo "🌐 Environment Files Found:"
if [ -f "frontend/.env.development" ]; then
    echo "✅ .env.development"
fi
if [ -f "frontend/.env.production" ]; then
    echo "✅ .env.production"
fi
if [ -f "frontend/.env.local" ]; then
    echo "✅ .env.local"
fi

echo ""
echo "🔍 Testing API Endpoints:"
echo ""

# Test localhost backend
test_api "http://localhost:3000" "Localhost Backend"

# Test production API
test_api "https://api.algomate.kroww.com" "Production API"

echo ""
echo "🚀 Development Commands:"
echo ""
echo "Frontend only (connects to localhost backend):"
echo "  ./dev.sh frontend-only"
echo ""
echo "Full stack (frontend + backend in containers):"
echo "  ./dev.sh full-stack"
echo ""
echo "Backend only:"
echo "  ./dev.sh backend-only"
echo ""
echo "Stop all:"
echo "  ./dev.sh stop"
echo ""

echo "📖 Environment Variable Priority (highest to lowest):"
echo "1. Docker Compose environment section"
echo "2. .env.local"
echo "3. .env.development (in dev mode)"
echo "4. .env.production (in prod mode)"
echo "5. Built-in defaults"
