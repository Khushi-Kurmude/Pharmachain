#!/bin/bash

# Medicine Supply Chain - Readiness Check Script
# Run this to see if you're ready to start the application

echo "=========================================="
echo "Medicine Supply Chain - Readiness Check"
echo "=========================================="
echo ""

# Check Node.js
echo "1. Checking Node.js..."
if command -v node &> /dev/null; then
    NODE_VERSION=$(node --version)
    echo "   ✅ Node.js installed: $NODE_VERSION"
else
    echo "   ❌ Node.js not found. Install Node.js 18+"
    echo "      Install: brew install node@18"
fi

# Check Docker
echo ""
echo "2. Checking Docker..."
if command -v docker &> /dev/null; then
    DOCKER_VERSION=$(docker --version)
    echo "   ✅ Docker installed: $DOCKER_VERSION"
    
    # Check if Docker is running
    if docker ps &> /dev/null; then
        echo "   ✅ Docker is running"
    else
        echo "   ❌ Docker is not running. Start Docker Desktop"
    fi
else
    echo "   ❌ Docker not found. Install Docker Desktop"
fi

# Check Fabric
echo ""
echo "3. Checking Hyperledger Fabric..."
if command -v peer &> /dev/null; then
    PEER_VERSION=$(peer version 2>&1 | grep Version | head -1)
    echo "   ✅ Fabric installed: $PEER_VERSION"
else
    echo "   ❌ Fabric not found. Install Fabric binaries"
    echo "      See SETUP_GUIDE.md for installation"
fi

# Check project dependencies
echo ""
echo "4. Checking project dependencies..."

if [ -d "chaincode/node_modules" ]; then
    echo "   ✅ Chaincode dependencies installed"
else
    echo "   ❌ Chaincode dependencies missing"
    echo "      Run: cd chaincode && npm install"
fi

if [ -d "api/node_modules" ]; then
    echo "   ✅ API dependencies installed"
else
    echo "   ❌ API dependencies missing"
    echo "      Run: cd api && npm install"
fi

if [ -d "frontend/node_modules" ]; then
    echo "   ✅ Frontend dependencies installed"
else
    echo "   ❌ Frontend dependencies missing"
    echo "      Run: cd frontend && npm install"
fi

# Check API configuration
echo ""
echo "5. Checking API configuration..."

if [ -f "api/.env" ]; then
    echo "   ✅ API .env file exists"
else
    echo "   ❌ API .env file missing"
    echo "      Run: cd api && cp .env.example .env"
    echo "      Then edit .env with your Fabric paths"
fi

# Check identities
echo ""
echo "6. Checking enrolled identities..."

if [ -d "api/wallet/admin" ]; then
    echo "   ✅ Admin identity enrolled"
else
    echo "   ❌ Admin identity not enrolled"
    echo "      Run: cd api && node enrollAdmin.js"
fi

if [ -d "api/wallet/appUser" ]; then
    echo "   ✅ App user registered"
else
    echo "   ❌ App user not registered"
    echo "      Run: cd api && node registerUser.js"
fi

# Check Fabric network
echo ""
echo "7. Checking Fabric network..."

if docker ps | grep -q "peer0.org1"; then
    echo "   ✅ Fabric network is running"
else
    echo "   ❌ Fabric network not running"
    echo "      Start network:"
    echo "      cd ~/fabric/fabric-samples/test-network"
    echo "      ./network.sh up createChannel -c mychannel -ca"
fi

echo ""
echo "=========================================="
echo "Summary"
echo "=========================================="
echo ""

# Count checks
TOTAL=7
PASSED=0

command -v node &> /dev/null && ((PASSED++))
docker ps &> /dev/null && ((PASSED++))
command -v peer &> /dev/null && ((PASSED++))
[ -d "chaincode/node_modules" ] && ((PASSED++))
[ -d "api/node_modules" ] && ((PASSED++))
[ -d "frontend/node_modules" ] && ((PASSED++))
[ -f "api/.env" ] && ((PASSED++))

if [ $PASSED -eq $TOTAL ]; then
    echo "✅ All checks passed! You're ready to start."
    echo ""
    echo "To start the application:"
    echo ""
    echo "Terminal 1:"
    echo "  cd api && npm start"
    echo ""
    echo "Terminal 2:"
    echo "  cd frontend && npm start"
    echo ""
else
    echo "⚠️  $PASSED/$TOTAL checks passed"
    echo ""
    echo "Please fix the issues above before starting."
    echo ""
    echo "For help, see:"
    echo "  - START_HERE.md"
    echo "  - HOW_TO_RUN.md"
    echo "  - SETUP_GUIDE.md"
fi

echo ""
