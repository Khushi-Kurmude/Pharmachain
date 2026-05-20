#!/bin/bash

# Medicine Supply Chain - Deploy Chaincode v2.0 Script
set -e

echo "=========================================="
echo "Deploying Medicine Supply Chain Chaincode v2.0"
echo "=========================================="

# Set environment variables
export PATH=$HOME/fabric/fabric-samples/bin:$PATH
export FABRIC_CFG_PATH=$HOME/fabric/fabric-samples/config

# Navigate to test network directory
cd /Users/khushikurmude/fabric/fabric-samples/test-network

echo "1. Installing chaincode on Org1 peer..."
# Set environment for Org1
export CORE_PEER_TLS_ENABLED=true
export CORE_PEER_LOCALMSPID="Org1MSP"
export CORE_PEER_TLS_ROOTCERT_FILE=${PWD}/organizations/peerOrganizations/org1.example.com/peers/peer0.org1.example.com/tls/ca.crt
export CORE_PEER_MSPCONFIGPATH=${PWD}/organizations/peerOrganizations/org1.example.com/users/Admin@org1.example.com/msp
export CORE_PEER_ADDRESS=localhost:7051

# Install chaincode on Org1
peer lifecycle chaincode install /Users/khushikurmude/Desktop/pharmachain-project/medicine-supply-chain-v2.tar.gz

echo "2. Installing chaincode on Org2 peer..."
# Set environment for Org2
export CORE_PEER_LOCALMSPID="Org2MSP"
export CORE_PEER_TLS_ROOTCERT_FILE=${PWD}/organizations/peerOrganizations/org2.example.com/peers/peer0.org2.example.com/tls/ca.crt
export CORE_PEER_MSPCONFIGPATH=${PWD}/organizations/peerOrganizations/org2.example.com/users/Admin@org2.example.com/msp
export CORE_PEER_ADDRESS=localhost:9051

# Install chaincode on Org2
peer lifecycle chaincode install /Users/khushikurmude/Desktop/pharmachain-project/medicine-supply-chain-v2.tar.gz

echo "3. Querying installed chaincode to get Package ID..."
peer lifecycle chaincode queryinstalled

echo ""
echo "=========================================="
echo "Chaincode installed on both peers!"
echo "=========================================="
echo ""
echo "Next steps:"
echo "1. Copy the Package ID from the output above"
echo "2. Run the approval and commit commands with that Package ID"
echo ""