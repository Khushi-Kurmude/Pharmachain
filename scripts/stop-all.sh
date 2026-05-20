#!/bin/bash

# Medicine Supply Chain - Stop All Services Script

set -e

echo "=========================================="
echo "Stopping Medicine Supply Chain Services"
echo "=========================================="

# Get the project root directory
PROJECT_ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"

# Stop API server
if [ -f "$PROJECT_ROOT/.api.pid" ]; then
    API_PID=$(cat "$PROJECT_ROOT/.api.pid")
    if ps -p $API_PID > /dev/null 2>&1; then
        echo "🛑 Stopping API Server (PID: $API_PID)..."
        kill $API_PID
        echo "✅ API Server stopped"
    else
        echo "ℹ️  API Server not running"
    fi
    rm "$PROJECT_ROOT/.api.pid"
else
    echo "ℹ️  No API PID file found"
fi

# Stop frontend
if [ -f "$PROJECT_ROOT/.frontend.pid" ]; then
    FRONTEND_PID=$(cat "$PROJECT_ROOT/.frontend.pid")
    if ps -p $FRONTEND_PID > /dev/null 2>&1; then
        echo "🛑 Stopping Frontend (PID: $FRONTEND_PID)..."
        kill $FRONTEND_PID
        echo "✅ Frontend stopped"
    else
        echo "ℹ️  Frontend not running"
    fi
    rm "$PROJECT_ROOT/.frontend.pid"
else
    echo "ℹ️  No Frontend PID file found"
fi

# Kill any remaining node processes on ports 3000 and 3001
echo ""
echo "🧹 Cleaning up any remaining processes..."
lsof -ti:3000 | xargs kill -9 2>/dev/null || true
lsof -ti:3001 | xargs kill -9 2>/dev/null || true

echo ""
echo "=========================================="
echo "✅ All services stopped"
echo "=========================================="
