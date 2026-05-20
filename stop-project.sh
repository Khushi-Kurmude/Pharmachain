#!/bin/bash

# Medicine Supply Chain - Complete Project Stop Script
set -e

echo "=========================================="
echo "🛑 Stopping Medicine Supply Chain Project"
echo "=========================================="

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

print_status() {
    echo -e "${BLUE}[INFO]${NC} $1"
}

print_success() {
    echo -e "${GREEN}[SUCCESS]${NC} $1"
}

# Stop API server
if [ -f .api.pid ]; then
    API_PID=$(cat .api.pid)
    print_status "Stopping API server (PID: $API_PID)..."
    kill $API_PID 2>/dev/null || true
    rm -f .api.pid
    print_success "API server stopped"
else
    print_status "Stopping any processes on port 3001..."
    lsof -ti:3001 | xargs kill -9 2>/dev/null || true
fi

# Stop frontend
if [ -f .frontend.pid ]; then
    FRONTEND_PID=$(cat .frontend.pid)
    print_status "Stopping frontend (PID: $FRONTEND_PID)..."
    kill $FRONTEND_PID 2>/dev/null || true
    rm -f .frontend.pid
    print_success "Frontend stopped"
else
    print_status "Stopping any processes on port 3000..."
    lsof -ti:3000 | xargs kill -9 2>/dev/null || true
fi

# Optional: Stop Docker containers (uncomment if you want to stop Fabric network too)
# print_status "Stopping Fabric network containers..."
# docker stop $(docker ps -q) 2>/dev/null || true
# print_success "Fabric network stopped"

echo ""
echo "=========================================="
echo "✅ Project Stopped Successfully!"
echo "=========================================="
echo ""
echo "To start again, run: ./start-project.sh"
echo ""