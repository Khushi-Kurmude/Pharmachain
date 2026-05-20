#!/bin/bash

# Medicine Supply Chain - Approve and Commit Chaincode v2.0 Script
set -e

echo "=========================================="
echo "Approving and Committing Chaincode v2.0"
echo "=========================================="

# Set environment variables
export PATH=$HOME/fabric/fabric-samples/bin:$PATH
export FABRIC_CFG_PATH=$HOME/fabric/fabric-samples/config

# Navigate to test network directory
cd /Users/khushikurmude/fabric/fabric-samples/test-network

# Package ID from installation
CC_PACKAGE_ID="medicine-supply-chain_2.0:85541eb3f40b4c3328b02e1656ce5643c3bffc2f964404766240b017fb876ee1"

echo "1. Approving chaincode for Org1..."
# Set environment for Org1
export CORE_PEER_TLS_ENABLED=true
export CORE_PEER_LOCALMSPID="Org1MSP"
export CORE_PEER_TLS_ROOTCERT_FILE=${PWD}/organizations/peerOrganizations/org1.example.com/peers/peer0.org1.example.com/tls/ca.crt
export CORE_PEER_MSPCONFIGPATH=${PWD}/organizations/peerOrganizations/org1.example.com/users/Admin@org1.example.com/msp
export CORE_PEER_ADDRESS=localhost:7051

# Approve chaincode for Org1
peer lifecycle chaincode approveformyorg \
  -o localhost:7050 \
  --ordererTLSHostnameOverride orderer.example.com \
  --channelID mychannel \
  --name medicine-supply-chain \
  --version 2.0 \
  --package-id $CC_PACKAGE_ID \
  --sequence 3 \
  --tls \
  --cafile "${PWD}/organizations/ordererOrganizations/example.com/orderers/orderer.example.com/msp/tlscacerts/tlsca.example.com-cert.pem"

echo "2. Approving chaincode for Org2..."
# Set environment for Org2
export CORE_PEER_LOCALMSPID="Org2MSP"
export CORE_PEER_TLS_ROOTCERT_FILE=${PWD}/organizations/peerOrganizations/org2.example.com/peers/peer0.org2.example.com/tls/ca.crt
export CORE_PEER_MSPCONFIGPATH=${PWD}/organizations/peerOrganizations/org2.example.com/users/Admin@org2.example.com/msp
export CORE_PEER_ADDRESS=localhost:9051

# Approve chaincode for Org2
peer lifecycle chaincode approveformyorg \
  -o localhost:7050 \
  --ordererTLSHostnameOverride orderer.example.com \
  --channelID mychannel \
  --name medicine-supply-chain \
  --version 2.0 \
  --package-id $CC_PACKAGE_ID \
  --sequence 3 \
  --tls \
  --cafile "${PWD}/organizations/ordererOrganizations/example.com/orderers/orderer.example.com/msp/tlscacerts/tlsca.example.com-cert.pem"

echo "3. Checking commit readiness..."
peer lifecycle chaincode checkcommitreadiness \
  --channelID mychannel \
  --name medicine-supply-chain \
  --version 2.0 \
  --sequence 3 \
  --tls \
  --cafile "${PWD}/organizations/ordererOrganizations/example.com/orderers/orderer.example.com/msp/tlscacerts/tlsca.example.com-cert.pem" \
  --output json

echo "4. Committing chaincode..."
peer lifecycle chaincode commit \
  -o localhost:7050 \
  --ordererTLSHostnameOverride orderer.example.com \
  --channelID mychannel \
  --name medicine-supply-chain \
  --version 2.0 \
  --sequence 3 \
  --tls \
  --cafile "${PWD}/organizations/ordererOrganizations/example.com/orderers/orderer.example.com/msp/tlscacerts/tlsca.example.com-cert.pem" \
  --peerAddresses localhost:7051 \
  --tlsRootCertFiles "${PWD}/organizations/peerOrganizations/org1.example.com/peers/peer0.org1.example.com/tls/ca.crt" \
  --peerAddresses localhost:9051 \
  --tlsRootCertFiles "${PWD}/organizations/peerOrganizations/org2.example.com/peers/peer0.org2.example.com/tls/ca.crt"

echo "5. Verifying chaincode commit..."
peer lifecycle chaincode querycommitted --channelID mychannel --name medicine-supply-chain

echo ""
echo "=========================================="
echo "✅ Chaincode v2.0 deployed successfully!"
echo "=========================================="
echo ""
echo "The new chaincode includes:"
echo "  - ArchiveBatch function"
echo "  - GetArchivedBatches function"
echo "  - All existing functionality"
echo ""