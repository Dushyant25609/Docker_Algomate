#!/bin/bash

# AlgoMate Development Helper Script

show_help() {
    echo "AlgoMate Development Helper"
    echo ""
    echo "Usage: ./dev.sh [COMMAND]"
    echo ""
    echo "Commands:"
    echo "  full-stack     Start both frontend and backend containers"
    echo "  frontend-only  Start only frontend container (connects to localhost backend)"
    echo "  backend-only   Start only backend container"
    echo "  stop          Stop all containers"
    echo "  logs          Show logs for all services"
    echo "  status        Show container status"
    echo "  clean         Stop containers and remove volumes"
    echo "  rebuild       Rebuild and start containers"
    echo "  help          Show this help message"
}

case "$1" in
    "full-stack")
        echo "🚀 Starting full development stack..."
        docker-compose -f docker-compose.dev.yml up -d
        echo "✅ Services running:"
        echo "   Frontend: http://localhost:5173"
        echo "   Backend:  http://localhost:3000"
        ;;
    "frontend-only")
        echo "🎨 Starting frontend only..."
        echo "⚠️  Note: Frontend will connect to localhost:3000 backend"
        docker-compose -f docker-compose.dev.yml up -d frontend-dev
        echo "✅ Frontend running: http://localhost:5173"
        ;;
    "backend-only")
        echo "⚙️  Starting backend only..."
        docker-compose -f docker-compose.dev.yml up -d backend-dev
        echo "✅ Backend running: http://localhost:3000"
        ;;
    "stop")
        echo "🛑 Stopping all containers..."
        docker-compose -f docker-compose.dev.yml down
        echo "✅ All containers stopped"
        ;;
    "logs")
        echo "📋 Showing logs (Press Ctrl+C to exit)..."
        if docker ps | grep -q "algomate-frontend-localhost"; then
            docker-compose -f docker-compose.frontend-only.yml logs -f
        else
            docker-compose -f docker-compose.dev.yml logs -f
        fi
        ;;
    "status")
        echo "📊 Container Status:"
        docker ps | grep algomate || echo "No AlgoMate containers running"
        ;;
    "clean")
        echo "🧹 Cleaning up containers and volumes..."
        docker-compose -f docker-compose.dev.yml down -v
        echo "✅ Cleanup complete"
        ;;
    "rebuild")
        echo "🔨 Rebuilding and starting containers..."
        docker-compose -f docker-compose.dev.yml down
        docker-compose -f docker-compose.dev.yml build --no-cache
        docker-compose -f docker-compose.dev.yml up -d
        echo "✅ Rebuild complete"
        ;;
    "help"|"")
        show_help
        ;;
    *)
        echo "❌ Unknown command: $1"
        echo ""
        show_help
        exit 1
        ;;
esac
