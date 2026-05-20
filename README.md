# Medicine Supply Chain - Hyperledger Fabric Project

A complete blockchain-based medicine supply chain tracking system built on Hyperledger Fabric v2.5+, optimized for ARM64 architecture (M3 MacBook).

## Overview

This project provides transparent, immutable tracking of medicine batches throughout the supply chain. It consists of three main components:

1. **Chaincode** (Smart Contracts) - Node.js chaincode for medicine batch management
2. **API Server** - Express.js REST API using Fabric Gateway SDK
3. **Frontend** - React web application for user interaction

## Features

- ✅ Create and register medicine batches on the blockchain
- ✅ Transfer ownership between supply chain participants
- ✅ Query batch information and complete audit trails
- ✅ Immutable transaction history for compliance and verification
- ✅ Modern Fabric v2.5+ patterns (Contract API, Gateway SDK)
- ✅ ARM64 native support for M3 MacBook

## Prerequisites

- **Node.js** 18+ (ARM64 compatible)
- **Hyperledger Fabric** 2.5+
- **Docker** and **Docker Compose**
- **npm** or **yarn**

## Project Structure

```
medicine-supply-chain/
├── chaincode/              # Smart contracts
│   ├── lib/
│   │   └── medicineContract.js
│   ├── test/
│   ├── index.js
│   └── package.json
├── api/                    # REST API server
│   ├── src/
│   │   ├── server.js
│   │   ├── fabricClient.js
│   │   ├── routes/
│   │   └── middleware/
│   ├── enrollAdmin.js
│   ├── registerUser.js
│   └── package.json
├── frontend/               # React web app
│   ├── src/
│   │   ├── components/
│   │   ├── services/
│   │   ├── utils/
│   │   └── App.js
│   └── package.json
└── README.md
```

## Quick Start

### 1. Set Up Hyperledger Fabric Network

For ARM64 (M3 MacBook), install Fabric binaries:

```bash
curl -sSL https://bit.ly/2ysbOFE | bash -s -- 2.5.0 1.5.0 -d -s -- --arch arm64
```

Start the test network:

```bash
cd fabric-samples/test-network
./network.sh up createChannel -c mychannel -ca
```

### 2. Deploy Chaincode

Package and install the chaincode:

```bash
# Package chaincode
cd chaincode
npm install

# Return to test-network directory
cd ../fabric-samples/test-network

# Package chaincode
peer lifecycle chaincode package medicine-supply-chain.tar.gz \
  --path ../../chaincode \
  --lang node \
  --label medicine-supply-chain_1.0

# Install on peer
peer lifecycle chaincode install medicine-supply-chain.tar.gz

# Approve and commit (follow Fabric documentation for your network setup)
```

### 3. Set Up API Server

```bash
cd api

# Install dependencies
npm install

# Configure environment
cp .env.example .env
# Edit .env with your network configuration

# Enroll admin
node enrollAdmin.js

# Register application user
node registerUser.js

# Start API server
npm start
```

The API server will run on `http://localhost:3000`

### 4. Set Up Frontend

```bash
cd frontend

# Install dependencies
npm install

# Start development server
npm start
```

The frontend will run on `http://localhost:3001`

## API Endpoints

### Health Check
```
GET /health
```

### Add Medicine Batch
```
POST /add-medicine
Content-Type: application/json

{
  "batchId": "BATCH001",
  "name": "Aspirin 500mg",
  "manufacturer": "PharmaCorp",
  "mfgDate": "2024-01-15",
  "expDate": "2026-01-15",
  "owner": "Manufacturer_PharmaCorp"
}
```

### Get Batch History
```
GET /history/:batchId
```

## Testing

### Chaincode Tests
```bash
cd chaincode
npm test
```

### API Tests
```bash
cd api
npm test
```

### Frontend Tests
```bash
cd frontend
npm test
```

## Development

### Chaincode Development
- Located in `chaincode/lib/medicineContract.js`
- Uses Fabric Contract API
- Includes comprehensive unit tests

### API Development
- Express.js server with Fabric Gateway SDK
- Error handling middleware
- Identity management scripts

### Frontend Development
- React 18+ with hooks
- Form validation
- API service layer
- Responsive design

## ARM64 Compatibility

This project is fully compatible with ARM64 architecture (M3 MacBook):

- Uses ARM64-compatible Fabric Docker images
- Native ARM64 Node.js runtime
- All dependencies support ARM64

## Security Considerations

- Identity credentials stored in `wallet/` directory (gitignored)
- TLS enabled for all Fabric network communication
- Input validation at API and chaincode layers
- Environment variables for sensitive configuration

## Troubleshooting

### Fabric Network Issues
- Ensure Docker is running
- Check network is up: `docker ps`
- Verify peer and orderer containers are healthy

### API Connection Issues
- Verify `.env` configuration
- Check TLS certificate paths
- Ensure admin and user identities are enrolled

### Frontend Issues
- Verify API server is running
- Check proxy configuration in `package.json`
- Ensure CORS is enabled on API server

## License

Apache-2.0

## Documentation

- [Chaincode README](chaincode/README.md)
- [API README](api/README.md)
- [Design Document](.kiro/specs/medicine-supply-chain/design.md)
- [Requirements Document](.kiro/specs/medicine-supply-chain/requirements.md)

## Support

For issues and questions, please refer to the project documentation or create an issue in the repository.
