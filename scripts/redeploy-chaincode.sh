#!/bin/bash

# Medicine Supply Chain - Redeploy Chaincode Script
# This script upgrades the chaincode to the latest version

set -e

echo "=========================================="
echo "Redeploying Medicine Supply Chain Chaincode"
echo "=========================================="

# Navigate to Fabric test network
cd ~/fabric/fabric-samples/test-network

# Set environment variables
export PATH=$HOME/fabric/fabric-samples/bin:$PATH
export FABRIC_CFG_PATH=$HOME/fabric/fabric-samples/config
export CORE_PEER_TLS_ENABLED=true
export CORE_PEER_LOCALMSPID="Org1MSP"
export CORE_PEER_TLS_ROOTCERT_FILE=${PWD}/organizations/peerOrganizations/org1.example.com/peers/peer0.org1.example.com/tls/ca.crt
export CORE_PEER_MSPCONFIGPATH=${PWD}/organizations/peerOrganizations/org1.example.com/users/Admin@org1.example.com/msp
export CORE_PEER_ADDRESS=localhost:7051

# Get the chaincode package ID
echo "Querying installed chaincode..."
peer lifecycle chaincode queryinstalled

echo ""
echo "Please copy the Package ID from the output above (looks like: medicine-supply-chain_1.0:abc123...)"
read -p "Enter the Package ID: " CC_PACKAGE_ID

if [ -z "$CC_PACKAGE_ID" ]; then
    echo "No Package ID provided. Please run the command above and try again."
    exit 1
fi

# Approve chaincode for Org1
echo ""
echo "Approving chaincode for Org1..."
peer lifecycle chaincode approveformyorg \
  -o localhost:7050 \
  --ordererTLSHostnameOverride orderer.example.com \
  --channelID mychannel \
  --name medicine-supply-chain \
  --version 2.0 \
  --package-id $CC_PACKAGE_ID \
  --sequence 2 \
  --tls \
  --cafile "${PWD}/organizations/ordererOrganizations/example.com/orderers/orderer.example.com/msp/tlscacerts/tlsca.example.com-cert.pem"

# Switch to Org2 and approve
export CORE_PEER_LOCALMSPID="Org2MSP"
export CORE_PEER_TLS_ROOTCERT_FILE=${PWD}/organizations/peerOrganizations/org2.example.com/peers/peer0.org2.example.com/tls/ca.crt
export CORE_PEER_MSPCONFIGPATH=${PWD}/organizations/peerOrganizations/org2.example.com/users/Admin@org2.example.com/msp
export CORE_PEER_ADDRESS=localhost:9051

echo "Approving chaincode for Org2..."
peer lifecycle chaincode approveformyorg \
  -o localhost:7050 \
  --ordererTLSHostnameOverride orderer.example.com \
  --channelID mychannel \
  --name medicine-supply-chain \
  --version 2.0 \
  --package-id $CC_PACKAGE_ID \
  --sequence 2 \
  --tls \
  --cafile "${PWD}/organizations/ordererOrganizations/example.com/orderers/orderer.example.com/msp/tlscacerts/tlsca.example.com-cert.pem"

# Check commit readiness
echo ""
echo "Checking commit readiness..."
peer lifecycle chaincode checkcommitreadiness \
  --channelID mychannel \
  --name medicine-supply-chain \
  --version 2.0 \
  --sequence 2 \
  --tls \
  --cafile "${PWD}/organizations/ordererOrganizations/example.com/orderers/orderer.example.com/msp/tlscacerts/tlsca.example.com-cert.pem" \
  --output json

# Commit the chaincode
echo ""
echo "Committing chaincode..."
peer lifecycle chaincode commit \
  -o localhost:7050 \
  --ordererTLSHostnameOverride orderer.example.com \
  --channelID mychannel \
  --name medicine-supply-chain \
  --version 2.0 \
  --sequence 2 \
  --tls \
  --cafile "${PWD}/organizations/ordererOrganizations/example.com/orderers/orderer.example.com/msp/tlscacerts/tlsca.example.com-cert.pem" \
  --peerAddresses localhost:7051 \
  --tlsRootCertFiles "${PWD}/organizations/peerOrganizations/org1.example.com/peers/peer0.org1.example.com/tls/ca.crt" \
  --peerAddresses localhost:9051 \
  --tlsRootCertFiles "${PWD}/organizations/peerOrganizations/org2.example.com/peers/peer0.org2.example.com/tls/ca.crt"

# Verify chaincode is committed
echo ""
echo "Verifying chaincode commit..."
peer lifecycle chaincode querycommitted --channelID mychannel --name medicine-supply-chain

# Initialize ledger with new schema
echo ""
echo "Initializing ledger with new schema..."
export CORE_PEER_LOCALMSPID="Org1MSP"
export CORE_PEER_MSPCONFIGPATH=${PWD}/organizations/peerOrganizations/org1.example.com/users/Admin@org1.example.com/msp
export CORE_PEER_TLS_ROOTCERT_FILE=${PWD}/organizations/peerOrganizations/org1.example.com/peers/peer0.org1.example.com/tls/ca.crt
export CORE_PEER_ADDRESS=localhost:7051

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

echo ""
echo "=========================================="
echo "✅ Chaincode upgraded to version 2.0!"
echo "=========================================="
echo ""
echo "The new chaincode includes:"
echo "  - Alphanumeric batch ID support"
echo "  - Stock tracking (totalStock, remainingStock)"
echo "  - Composition field for ingredients"
echo "  - Archive/soft-delete functionality"
echo ""
echo "Next steps:"
echo "  1. Restart your API server"
echo "  2. Test with the new fields"
