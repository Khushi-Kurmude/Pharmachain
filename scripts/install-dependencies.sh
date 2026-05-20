#!/bin/bash

# Medicine Supply Chain - Install Dependencies Script
# This script installs all project dependencies

set -e

echo "=========================================="
echo "Installing Medicine Supply Chain Dependencies"
echo "=========================================="

# Get the project root directory
PROJECT_ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"

# Install chaincode dependencies
echo ""
echo "📦 Installing chaincode dependencies..."
cd "$PROJECT_ROOT/chaincode"
npm install
echo "✅ Chaincode dependencies installed"

# Install API dependencies
echo ""
echo "📦 Installing API dependencies..."
cd "$PROJECT_ROOT/api"
npm install
echo "✅ API dependencies installed"

# Install frontend dependencies
echo ""
echo "📦 Installing frontend dependencies..."
cd "$PROJECT_ROOT/frontend"
npm install
echo "✅ Frontend dependencies installed"

echo ""
echo "=========================================="
echo "✅ All dependencies installed successfully!"
echo "=========================================="
echo ""
echo "Next steps:"
echo "1. Set up Hyperledger Fabric network (see SETUP_GUIDE.md)"
echo "2. Deploy chaincode"
echo "3. Configure API server (.env file)"
echo "4. Enroll identities"
echo "5. Start the application"
