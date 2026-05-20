#!/bin/bash

# Medicine Supply Chain - Start All Services Script
# This script starts the API server and frontend in separate terminal windows

set -e

echo "=========================================="
echo "Starting Medicine Supply Chain Services"
echo "=========================================="

# Get the project root directory
PROJECT_ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"

# Check if API dependencies are installed
if [ ! -d "$PROJECT_ROOT/api/node_modules" ]; then
    echo "❌ API dependencies not installed. Run ./scripts/install-dependencies.sh first"
    exit 1
fi

# Check if frontend dependencies are installed
if [ ! -d "$PROJECT_ROOT/frontend/node_modules" ]; then
    echo "❌ Frontend dependencies not installed. Run ./scripts/install-dependencies.sh first"
    exit 1
fi

# Check if .env file exists
if [ ! -f "$PROJECT_ROOT/api/.env" ]; then
    echo "❌ API .env file not found. Copy .env.example to .env and configure it"
    exit 1
fi

# Check if wallet exists (identities enrolled)
if [ ! -f "$PROJECT_ROOT/api/wallet/admin.id" ]; then
    echo "❌ Admin identity not enrolled. Run: cd api && node enrollAdmin.js"
    exit 1
fi

if [ ! -f "$PROJECT_ROOT/api/wallet/appUser.id" ] && [ ! -f "$PROJECT_ROOT/api/wallet/appUser2.id" ]; then
    echo "❌ App user not registered. Run: cd api && node registerUser.js"
    exit 1
fi

echo ""
echo "🚀 Starting API Server..."
cd "$PROJECT_ROOT/api"

# Start API in background
npm start &
API_PID=$!
echo "✅ API Server started (PID: $API_PID)"

# Wait for API to be ready
echo "⏳ Waiting for API server to be ready..."
sleep 5

# Check if API is responding
if curl -s http://localhost:3001/health > /dev/null; then
    echo "✅ API Server is healthy"
else
    echo "❌ API Server is not responding"
    kill $API_PID 2>/dev/null || true
    exit 1
fi

echo ""
echo "🚀 Starting Frontend..."
cd "$PROJECT_ROOT/frontend"

# Start frontend in background
npm start &
FRONTEND_PID=$!
echo "✅ Frontend started (PID: $FRONTEND_PID)"

echo ""
echo "=========================================="
echo "✅ All services started successfully!"
echo "=========================================="
echo ""
echo "📍 Frontend: http://localhost:3000"
echo "📍 API Server: http://localhost:3001"
echo ""
echo "API PID: $API_PID"
echo "Frontend PID: $FRONTEND_PID"
echo ""
echo "To stop services:"
echo "  kill $API_PID $FRONTEND_PID"
echo ""
echo "Or use: ./scripts/stop-all.sh"
echo ""

# Save PIDs to file for stop script
echo "$API_PID" > "$PROJECT_ROOT/.api.pid"
echo "$FRONTEND_PID" > "$PROJECT_ROOT/.frontend.pid"

# Wait for user interrupt
echo "Press Ctrl+C to stop all services..."
wait
