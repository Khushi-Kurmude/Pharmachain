# Quick Start Guide

The fastest way to get the Medicine Supply Chain system running.

## Prerequisites

- ✅ Node.js 18+ installed
- ✅ Docker Desktop running
- ✅ Hyperledger Fabric 2.5+ installed

If you don't have these, see [SETUP_GUIDE.md](SETUP_GUIDE.md) for detailed installation instructions.

## Quick Start (5 Steps)

### 1. Install Dependencies

```bash
chmod +x scripts/*.sh
./scripts/install-dependencies.sh
```

### 2. Start Fabric Network

```bash
cd ~/fabric/fabric-samples/test-network
./network.sh down
./network.sh up createChannel -c mychannel -ca
```

### 3. Deploy Chaincode

```bash
# Set environment
export PATH=$HOME/fabric/fabric-samples/bin:$PATH
export FABRIC_CFG_PATH=$HOME/fabric/fabric-samples/config

# Use the Fabric CLI or follow the detailed deployment steps in SETUP_GUIDE.md
# For now, we'll use the test network script:
cd ~/fabric/fabric-samples/test-network

# Deploy chaincode (replace /path/to with your actual path)
./network.sh deployCC -ccn medicine-supply-chain -ccp /path/to/medicine-supply-chain/chaincode -ccl javascript
```

### 4. Configure and Setup API

```bash
cd /path/to/medicine-supply-chain/api

# Create .env file
cp .env.example .env

# Edit .env - Update TLS_CERT_PATH to your Fabric installation
# Example: TLS_CERT_PATH=/Users/yourname/fabric/fabric-samples/test-network/organizations/peerOrganizations/org1.example.com/peers/peer0.org1.example.com/tls/ca.crt

# Enroll identities
node enrollAdmin.js
node registerUser.js
```

### 5. Start Services

```bash
# Terminal 1 - Start API
cd api
npm start

# Terminal 2 - Start Frontend
cd frontend
npm start
```

## Access the Application

- **Frontend**: http://localhost:3001
- **API**: http://localhost:3000
- **Health Check**: http://localhost:3000/health

## Test It Out

1. **Register a Medicine Batch**:
   - Open http://localhost:3001
   - Fill in the form with test data
   - Click "Create Batch"

2. **Search History**:
   - Enter a batch ID (try `BATCH001`, `BATCH002`, or `BATCH003` for sample data)
   - Click "Search"
   - View the transaction timeline

## Troubleshooting

### "Blockchain network unavailable"
```bash
# Check Docker containers
docker ps

# Restart network if needed
cd ~/fabric/fabric-samples/test-network
./network.sh down
./network.sh up createChannel -c mychannel -ca
```

### "Failed to enroll admin"
```bash
# Check CA is running
docker logs ca_org1

# Verify connection-profile.json paths
nano api/connection-profile.json
```

### Port already in use
```bash
# Kill processes on ports 3000 and 3001
lsof -ti:3000 | xargs kill -9
lsof -ti:3001 | xargs kill -9
```

## Stop Everything

```bash
# Stop services (Ctrl+C in each terminal)

# Or use the stop script
./scripts/stop-all.sh

# Stop Fabric network
cd ~/fabric/fabric-samples/test-network
./network.sh down
```

## Next Steps

- Read [SETUP_GUIDE.md](SETUP_GUIDE.md) for detailed explanations
- Explore the code in `chaincode/`, `api/`, and `frontend/`
- Check the design document: `.kiro/specs/medicine-supply-chain/design.md`
- Run tests: `npm test` in each directory

## Need Help?

See [SETUP_GUIDE.md](SETUP_GUIDE.md) for:
- Detailed installation instructions
- Step-by-step deployment guide
- Comprehensive troubleshooting
- Testing examples
