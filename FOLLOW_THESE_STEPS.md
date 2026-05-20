# 🎯 Follow These Steps - Your Personal Guide

Based on your system check, here's exactly what you need to do:

---

## ✅ Step 1: Start Docker Desktop (2 minutes)

```bash
# Open Docker Desktop
open -a Docker
```

**Wait** until you see "Docker Desktop is running" in the menu bar.

Verify it's running:
```bash
docker ps
```
You should see a table (even if empty).

---

## ✅ Step 2: Install Hyperledger Fabric (10 minutes)

```bash
# Create directory for Fabric
mkdir -p ~/fabric
cd ~/fabric

# Download Fabric binaries for M3 Mac (ARM64)
curl -sSL https://bit.ly/2ysbOFE | bash -s -- 2.5.0 1.5.0 -d -s -- --arch arm64
```

This will download:
- Fabric binaries
- Docker images
- Sample networks

**Add Fabric to your PATH:**

```bash
# Open your shell config file
nano ~/.zshrc

# Add these lines at the end:
export PATH=$HOME/fabric/fabric-samples/bin:$PATH
export FABRIC_CFG_PATH=$HOME/fabric/fabric-samples/config

# Save (Ctrl+O, Enter, Ctrl+X)

# Apply changes
source ~/.zshrc
```

**Verify installation:**
```bash
peer version
```
You should see: `Version: 2.5.x`

---

## ✅ Step 3: Start Fabric Network (5 minutes)

```bash
# Navigate to test network
cd ~/fabric/fabric-samples/test-network

# Clean up any previous network
./network.sh down

# Start the network with CA
./network.sh up createChannel -c mychannel -ca
```

**Verify network is running:**
```bash
docker ps
```
You should see containers:
- peer0.org1.example.com
- peer0.org2.example.com
- orderer.example.com
- ca_org1
- ca_org2

---

## ✅ Step 4: Deploy Chaincode (10 minutes)

```bash
# Still in test-network directory
cd ~/fabric/fabric-samples/test-network

# Deploy the chaincode using the network script
./network.sh deployCC \
  -ccn medicine-supply-chain \
  -ccp /Users/khushikurmude/Desktop/pharmachain-project/chaincode \
  -ccl javascript
```

This will:
- Package the chaincode
- Install on peers
- Approve for both orgs
- Commit to channel

**Verify deployment:**
```bash
peer lifecycle chaincode querycommitted --channelID mychannel --name medicine-supply-chain
```

**Initialize the ledger:**
```bash
# Set environment
export PATH=$HOME/fabric/fabric-samples/bin:$PATH
export FABRIC_CFG_PATH=$HOME/fabric/fabric-samples/config
export CORE_PEER_TLS_ENABLED=true
export CORE_PEER_LOCALMSPID="Org1MSP"
export CORE_PEER_TLS_ROOTCERT_FILE=${PWD}/organizations/peerOrganizations/org1.example.com/peers/peer0.org1.example.com/tls/ca.crt
export CORE_PEER_MSPCONFIGPATH=${PWD}/organizations/peerOrganizations/org1.example.com/users/Admin@org1.example.com/msp
export CORE_PEER_ADDRESS=localhost:7051

# Initialize ledger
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

---

## ✅ Step 5: Configure API (3 minutes)

```bash
# Go to your project
cd /Users/khushikurmude/Desktop/pharmachain-project/api

# Create .env file
cp .env.example .env

# Update connection profile paths
./update-paths.sh

# Edit .env file
nano .env
```

**Update these lines in .env:**
```bash
TLS_CERT_PATH=/Users/khushikurmude/fabric/fabric-samples/test-network/organizations/peerOrganizations/org1.example.com/peers/peer0.org1.example.com/tls/ca.crt
```

Save (Ctrl+O, Enter, Ctrl+X)

---

## ✅ Step 6: Enroll Identities (2 minutes)

```bash
# Still in /api directory

# Enroll admin
node enrollAdmin.js
```
You should see: `Successfully enrolled admin user`

```bash
# Register app user
node registerUser.js
```
You should see: `Successfully registered and enrolled user "appUser"`

---

## ✅ Step 7: Start API Server (1 minute)

**Open a NEW terminal window** (keep this one open):

```bash
cd /Users/khushikurmude/Desktop/pharmachain-project/api
npm start
```

You should see:
```
Medicine Supply Chain API server running on http://0.0.0.0:3000
Health check available at http://0.0.0.0:3000/health
```

**Test it:**
```bash
# In another terminal
curl http://localhost:3000/health
```

---

## ✅ Step 8: Start Frontend (1 minute)

**Open ANOTHER NEW terminal window**:

```bash
cd /Users/khushikurmude/Desktop/pharmachain-project/frontend
npm start
```

Your browser should automatically open to: `http://localhost:3001`

---

## 🎉 Step 9: Test the Application

### Test 1: Register a Medicine Batch

In the browser at `http://localhost:3001`:

1. Fill in the form:
   - Batch ID: `TEST001`
   - Medicine Name: `Test Medicine`
   - Manufacturer: `Test Pharma`
   - Manufacturing Date: `2024-01-01`
   - Expiry Date: `2026-01-01`
   - Owner: `TestOwner`

2. Click "Create Batch"

3. You should see: "Medicine batch created successfully"

### Test 2: Search History

1. In the search box, enter: `TEST001`
2. Click "Search"
3. You should see the transaction timeline

### Test 3: Try Sample Data

Search for these pre-loaded batches:
- `BATCH001`
- `BATCH002`
- `BATCH003`

---

## 🛑 How to Stop Everything

### Stop Services
```bash
# In each terminal, press: Ctrl+C
```

### Stop Fabric Network
```bash
cd ~/fabric/fabric-samples/test-network
./network.sh down
```

---

## ❓ Troubleshooting

### "Docker is not running"
```bash
open -a Docker
# Wait for it to start
```

### "peer: command not found"
```bash
# Add to PATH
export PATH=$HOME/fabric/fabric-samples/bin:$PATH
source ~/.zshrc
```

### "Failed to enroll admin"
```bash
# Check CA is running
docker logs ca_org1

# Restart network if needed
cd ~/fabric/fabric-samples/test-network
./network.sh down
./network.sh up createChannel -c mychannel -ca
```

### "Port 3000 already in use"
```bash
lsof -ti:3000 | xargs kill -9
```

---

## 📊 Progress Tracker

Use this to track your progress:

- [ ] Step 1: Docker Desktop running
- [ ] Step 2: Fabric installed
- [ ] Step 3: Fabric network running
- [ ] Step 4: Chaincode deployed
- [ ] Step 5: API configured
- [ ] Step 6: Identities enrolled
- [ ] Step 7: API server running
- [ ] Step 8: Frontend running
- [ ] Step 9: Application tested

---

## 🎯 Quick Reference

**Check if ready:**
```bash
cd /Users/khushikurmude/Desktop/pharmachain-project
./check-ready.sh
```

**Start API:**
```bash
cd /Users/khushikurmude/Desktop/pharmachain-project/api
npm start
```

**Start Frontend:**
```bash
cd /Users/khushikurmude/Desktop/pharmachain-project/frontend
npm start
```

**Access Application:**
- Frontend: http://localhost:3001
- API: http://localhost:3000
- Health: http://localhost:3000/health

---

**You're on Step 1 now. Let's start with Docker Desktop! 🚀**
