#!/bin/bash

# Medicine Supply Chain - Complete Project Startup Script
set -e

echo "=========================================="
echo "🚀 Starting Medicine Supply Chain Project"
echo "=========================================="

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Function to print colored output
print_status() {
    echo -e "${BLUE}[INFO]${NC} $1"
}

print_success() {
    echo -e "${GREEN}[SUCCESS]${NC} $1"
}

print_warning() {
    echo -e "${YELLOW}[WARNING]${NC} $1"
}

print_error() {
    echo -e "${RED}[ERROR]${NC} $1"
}

# Check if Docker is running
print_status "Checking Docker status..."
if ! docker info > /dev/null 2>&1; then
    print_error "Docker is not running. Please start Docker Desktop first."
    exit 1
fi
print_success "Docker is running"

# Start all Docker containers (Fabric network)
print_status "Starting Fabric network containers..."
CONTAINERS=$(docker ps -a -q)
if [ -n "$CONTAINERS" ]; then
    docker start $CONTAINERS > /dev/null 2>&1
    print_success "Fabric network containers started"
else
    print_warning "No Docker containers found. You may need to set up the Fabric network first."
fi

# Wait for containers to be ready
print_status "Waiting for Fabric network to be ready..."
sleep 5

# Check if Fabric network is healthy
print_status "Checking Fabric network health..."
FABRIC_CONTAINERS=$(docker ps --filter "name=peer0.org1.example.com" --format "{{.Names}}")
if [ -n "$FABRIC_CONTAINERS" ]; then
    print_success "Fabric network is healthy"
else
    print_error "Fabric network containers not found. Please check your Fabric setup."
    exit 1
fi

# Kill any existing processes on ports 3000 and 3001
print_status "Cleaning up existing processes..."
lsof -ti:3000 | xargs kill -9 2>/dev/null || true
lsof -ti:3001 | xargs kill -9 2>/dev/null || true
print_success "Cleaned up existing processes"

# Start API server in background
print_status "Starting API server..."
cd api
npm start > ../api.log 2>&1 &
API_PID=$!
echo $API_PID > ../.api.pid
cd ..
print_success "API server started (PID: $API_PID)"

# Wait for API to be ready
print_status "Waiting for API server to be ready..."
for i in {1..30}; do
    if curl -s http://localhost:3001/health > /dev/null 2>&1; then
        print_success "API server is healthy"
        break
    fi
    if [ $i -eq 30 ]; then
        print_error "API server failed to start. Check api.log for details."
        exit 1
    fi
    sleep 1
done

# Start frontend in background
print_status "Starting frontend..."
cd frontend
npm start > ../frontend.log 2>&1 &
FRONTEND_PID=$!
echo $FRONTEND_PID > ../.frontend.pid
cd ..
print_success "Frontend started (PID: $FRONTEND_PID)"

# Wait for frontend to be ready
print_status "Waiting for frontend to be ready..."
for i in {1..60}; do
    if curl -s http://localhost:3000 > /dev/null 2>&1; then
        print_success "Frontend is ready"
        break
    fi
    if [ $i -eq 60 ]; then
        print_warning "Frontend may still be starting. Check frontend.log for details."
        break
    fi
    sleep 2
done

echo ""
echo "=========================================="
echo "✅ Medicine Supply Chain Project Started!"
echo "=========================================="
echo ""
echo "🌐 Frontend:     http://localhost:3000"
echo "🔧 API Server:   http://localhost:3001"
echo "❤️  Health Check: http://localhost:3001/health"
echo ""
echo "📊 Process IDs:"
echo "   API:      $API_PID"
echo "   Frontend: $FRONTEND_PID"
echo ""
echo "📝 Logs:"
echo "   API:      tail -f api.log"
echo "   Frontend: tail -f frontend.log"
echo ""
echo "🛑 To stop everything:"
echo "   ./stop-project.sh"
echo ""
echo "🎉 Ready to use! Open http://localhost:3000 in your browser"
echo ""