# Medicine Supply Chain - Complete Setup Guide

This guide will walk you through setting up and running the complete Medicine Supply Chain system on your M3 MacBook.

## Prerequisites Installation

### 1. Install Homebrew (if not already installed)
```bash
/bin/bash -c "$(curl -fsSL https://raw.githubusercontent.com/Homebrew/install/HEAD/install.sh)"
```

### 2. Install Node.js 18+
```bash
brew install node@18
node --version  # Should show v18.x.x or higher
```

### 3. Install Docker Desktop for Mac (ARM64)
Download from: https://www.docker.com/products/docker-desktop/

Or install via Homebrew:
```bash
brew install --cask docker
```

Start Docker Desktop and ensure it's running.

### 4. Install Hyperledger Fabric Binaries (ARM64)
```bash
# Create a directory for Fabric
mkdir -p ~/fabric
cd ~/fabric

# Download Fabric binaries and samples for ARM64
curl -sSL https://bit.ly/2ysbOFE | bash -s -- 2.5.0 1.5.0 -d -s -- --arch arm64

# Add Fabric binaries to PATH (add to ~/.zshrc or ~/.bash_profile)
export PATH=$HOME/fabric/fabric-samples/bin:$PATH
export FABRIC_CFG_PATH=$HOME/fabric/fabric-samples/config
```

Verify installation:
```bash
peer version
```

## Step-by-Step Setup

### Step 1: Install Project Dependencies

```bash
# Navigate to your project root
cd /path/to/medicine-supply-chain

# Install chaincode dependencies
cd chaincode
npm install
cd ..

# Install API dependencies
cd api
npm install
cd ..

# Install frontend dependencies
cd frontend
npm install
cd ..
```

### Step 2: Start Hyperledger Fabric Test Network

```bash
# Navigate to Fabric test network
cd ~/fabric/fabric-samples/test-network

# Clean up any previous network
./network.sh down

# Start the network with Certificate Authority
./network.sh up createChannel -c mychannel -ca

# Verify network is running
docker ps
# You should see containers: peer0.org1, peer0.org2, orderer, ca_org1, ca_org2
```

### Step 3: Deploy Chaincode

```bash
# Set environment variables
export PATH=$HOME/fabric/fabric-samples/bin:$PATH
export FABRIC_CFG_PATH=$HOME/fabric/fabric-samples/config
export CORE_PEER_TLS_ENABLED=true
export CORE_PEER_LOCALMSPID="Org1MSP"
export CORE_PEER_TLS_ROOTCERT_FILE=${PWD}/organizations/peerOrganizations/org1.example.com/peers/peer0.org1.example.com/tls/ca.crt
export CORE_PEER_MSPCONFIGPATH=${PWD}/organizations/peerOrganizations/org1.example.com/users/Admin@org1.example.com/msp
export CORE_PEER_ADDRESS=localhost:7051

# Navigate to your chaincode directory
cd /path/to/medicine-supply-chain/chaincode

# Package the chaincode
peer lifecycle chaincode package medicine-supply-chain.tar.gz \
  --path . \
  --lang node \
  --label medicine-supply-chain_1.0

# Go back to test-network
cd ~/fabric/fabric-samples/test-network

# Install chaincode on Org1 peer
peer lifecycle chaincode install /path/to/medicine-supply-chain/chaincode/medicine-supply-chain.tar.gz

# Install chaincode on Org2 peer
export CORE_PEER_LOCALMSPID="Org2MSP"
export CORE_PEER_TLS_ROOTCERT_FILE=${PWD}/organizations/peerOrganizations/org2.example.com/peers/peer0.org2.example.com/tls/ca.crt
export CORE_PEER_MSPCONFIGPATH=${PWD}/organizations/peerOrganizations/org2.example.com/users/Admin@org2.example.com/msp
export CORE_PEER_ADDRESS=localhost:9051

peer lifecycle chaincode install /path/to/medicine-supply-chain/chaincode/medicine-supply-chain.tar.gz

# Query installed chaincode to get package ID
peer lifecycle chaincode queryinstalled

# Copy the Package ID from the output (looks like: medicine-supply-chain_1.0:abc123...)
export CC_PACKAGE_ID=<paste_package_id_here>

# Approve chaincode for Org2
peer lifecycle chaincode approveformyorg \
  -o localhost:7050 \
  --ordererTLSHostnameOverride orderer.example.com \
  --channelID mychannel \
  --name medicine-supply-chain \
  --version 1.0 \
  --package-id $CC_PACKAGE_ID \
  --sequence 1 \
  --tls \
  --cafile "${PWD}/organizations/ordererOrganizations/example.com/orderers/orderer.example.com/msp/tlscacerts/tlsca.example.com-cert.pem"

# Switch back to Org1 and approve
export CORE_PEER_LOCALMSPID="Org1MSP"
export CORE_PEER_MSPCONFIGPATH=${PWD}/organizations/peerOrganizations/org1.example.com/users/Admin@org1.example.com/msp
export CORE_PEER_TLS_ROOTCERT_FILE=${PWD}/organizations/peerOrganizations/org1.example.com/peers/peer0.org1.example.com/tls/ca.crt
export CORE_PEER_ADDRESS=localhost:7051

peer lifecycle chaincode approveformyorg \
  -o localhost:7050 \
  --ordererTLSHostnameOverride orderer.example.com \
  --channelID mychannel \
  --name medicine-supply-chain \
  --version 1.0 \
  --package-id $CC_PACKAGE_ID \
  --sequence 1 \
  --tls \
  --cafile "${PWD}/organizations/ordererOrganizations/example.com/orderers/orderer.example.com/msp/tlscacerts/tlsca.example.com-cert.pem"

# Check commit readiness
peer lifecycle chaincode checkcommitreadiness \
  --channelID mychannel \
  --name medicine-supply-chain \
  --version 1.0 \
  --sequence 1 \
  --tls \
  --cafile "${PWD}/organizations/ordererOrganizations/example.com/orderers/orderer.example.com/msp/tlscacerts/tlsca.example.com-cert.pem" \
  --output json

# Commit the chaincode
peer lifecycle chaincode commit \
  -o localhost:7050 \
  --ordererTLSHostnameOverride orderer.example.com \
  --channelID mychannel \
  --name medicine-supply-chain \
  --version 1.0 \
  --sequence 1 \
  --tls \
  --cafile "${PWD}/organizations/ordererOrganizations/example.com/orderers/orderer.example.com/msp/tlscacerts/tlsca.example.com-cert.pem" \
  --peerAddresses localhost:7051 \
  --tlsRootCertFiles "${PWD}/organizations/peerOrganizations/org1.example.com/peers/peer0.org1.example.com/tls/ca.crt" \
  --peerAddresses localhost:9051 \
  --tlsRootCertFiles "${PWD}/organizations/peerOrganizations/org2.example.com/peers/peer0.org2.example.com/tls/ca.crt"

# Verify chaincode is committed
peer lifecycle chaincode querycommitted --channelID mychannel --name medicine-supply-chain

# Initialize the ledger
peer chaincode invoke \
  -o localhost:7050 \
  --ordererTLSHostnameOverride orderer.example.com \
  --tls \
  --cafile "${PWD}/organizations/ordererOrganizations/example.com/orderers/orderer.example.com/msp/tlscacerts/tlsca.example.com-cert.pem" \
  -C mychannel \
  -n medicine-supply-chain \
  --peerAddresses localhost:7051 \
  --tlsRootCertFiles "${PWD}/organizations/peerOrganizations/org1.example.com/peers/peer0.org1.example.com/tls/ca.crt" \
  --peerAddresses localhost:9051 \
  --tlsRootCertFiles "${PWD}/organizations/peerOrganizations/org2.example.com/peers/peer0.org2.example.com/tls/ca.crt" \
  -c '{"function":"InitLedger","Args":[]}'
```

### Step 4: Configure API Server

```bash
cd /path/to/medicine-supply-chain/api

# Create .env file
cp .env.example .env

# Edit .env file with correct paths
nano .env
```

Update the `.env` file:
```bash
PORT=3000
HOST=0.0.0.0

CHANNEL_NAME=mychannel
CHAINCODE_NAME=medicine-supply-chain
MSP_ID=Org1MSP

PEER_ENDPOINT=localhost:7051
PEER_HOST_ALIAS=peer0.org1.example.com

# Update this path to your actual Fabric installation
TLS_CERT_PATH=$HOME/fabric/fabric-samples/test-network/organizations/peerOrganizations/org1.example.com/peers/peer0.org1.example.com/tls/ca.crt

WALLET_PATH=./wallet
USER_ID=appUser
```

Update `connection-profile.json` with correct paths:
```bash
nano connection-profile.json
```

Replace the paths with your actual Fabric installation path (replace `../fabric-network` with `$HOME/fabric/fabric-samples/test-network`).

### Step 5: Enroll Identities

```bash
# Still in /api directory

# Enroll admin
node enrollAdmin.js

# Register application user
node registerUser.js
```

You should see success messages for both operations.

### Step 6: Start API Server

```bash
# In /api directory
npm start
```

You should see:
```
Medicine Supply Chain API server running on http://0.0.0.0:3000
Health check available at http://0.0.0.0:3000/health
```

Test the API:
```bash
# In a new terminal
curl http://localhost:3000/health
```

### Step 7: Start Frontend

```bash
# Open a new terminal
cd /path/to/medicine-supply-chain/frontend

# Start the React app
npm start
```

The browser should automatically open to `http://localhost:3001`

## Testing the Application

### 1. Test via Frontend (Browser)

Open `http://localhost:3001` in your browser.

**Register a Medicine Batch:**
- Fill in the form:
  - Batch ID: `TEST001`
  - Medicine Name: `Test Medicine`
  - Manufacturer: `Test Pharma`
  - Manufacturing Date: `2024-01-01`
  - Expiry Date: `2026-01-01`
  - Owner: `TestOwner`
- Click "Create Batch"

**Search History:**
- Enter Batch ID: `TEST001`
- Click "Search"
- View the transaction history

### 2. Test via API (curl)

**Add Medicine:**
```bash
curl -X POST http://localhost:3000/add-medicine \
  -H "Content-Type: application/json" \
  -d '{
    "batchId": "CURL001",
    "name": "Aspirin",
    "manufacturer": "PharmaCorp",
    "mfgDate": "2024-01-15",
    "expDate": "2026-01-15",
    "owner": "Manufacturer_A"
  }'
```

**Get History:**
```bash
curl http://localhost:3000/history/CURL001
```

### 3. Test Sample Data

The chaincode was initialized with 3 sample batches. Try searching for:
- `BATCH001`
- `BATCH002`
- `BATCH003`

## Troubleshooting

### Issue: "Blockchain network unavailable"
**Solution:**
- Check if Docker containers are running: `docker ps`
- Restart the Fabric network:
  ```bash
  cd ~/fabric/fabric-samples/test-network
  ./network.sh down
  ./network.sh up createChannel -c mychannel -ca
  ```

### Issue: "Failed to enroll admin"
**Solution:**
- Ensure the Fabric network is running
- Check the CA container: `docker logs ca_org1`
- Verify the connection-profile.json paths are correct

### Issue: "Cannot connect to peer"
**Solution:**
- Check TLS_CERT_PATH in .env file
- Verify the peer is running: `docker ps | grep peer0.org1`
- Check peer logs: `docker logs peer0.org1.example.com`

### Issue: Frontend can't connect to API
**Solution:**
- Verify API is running on port 3000
- Check CORS is enabled in API server
- Verify proxy setting in frontend/package.json

## Stopping the Application

```bash
# Stop frontend (Ctrl+C in the terminal)

# Stop API server (Ctrl+C in the terminal)

# Stop Fabric network
cd ~/fabric/fabric-samples/test-network
./network.sh down
```

## Next Steps

- Explore the chaincode in `chaincode/lib/medicineContract.js`
- Modify the frontend UI in `frontend/src/components/`
- Add new API endpoints in `api/src/routes/medicine.js`
- Run tests: `npm test` in each directory

## Support

For issues, refer to:
- [Hyperledger Fabric Documentation](https://hyperledger-fabric.readthedocs.io/)
- Project README.md files in each directory
- Design and requirements documents in `.kiro/specs/medicine-supply-chain/`
