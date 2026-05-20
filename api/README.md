# Medicine Supply Chain API Server

Express.js REST API server for the Medicine Supply Chain system using Hyperledger Fabric Gateway SDK.

## Overview

This API server provides REST endpoints to interact with the Medicine Supply Chain blockchain network. It uses the modern Fabric Gateway SDK (v1.5+) for blockchain communication.

## Prerequisites

- Node.js 18+ (ARM64 compatible for M3 MacBook)
- Hyperledger Fabric 2.5+ network running
- npm or yarn

## Installation

```bash
npm install
```

## Configuration

1. Copy the example environment file:
```bash
cp .env.example .env
```

2. Update `.env` with your Fabric network configuration:
   - `CHANNEL_NAME`: Your Fabric channel name
   - `CHAINCODE_NAME`: Deployed chaincode name
   - `PEER_ENDPOINT`: Peer gRPC endpoint
   - `TLS_CERT_PATH`: Path to peer TLS certificate

3. Update `connection-profile.json` with your network topology

## Identity Management

Before starting the API server, you need to enroll identities:

### 1. Enroll Admin
```bash
node enrollAdmin.js
```

### 2. Register Application User
```bash
node registerUser.js
```

These scripts will create credentials in the `wallet/` directory.

## Running the Server

### Development mode (with auto-reload)
```bash
npm run dev
```

### Production mode
```bash
npm start
```

The server will start on `http://localhost:3000` by default.

## API Endpoints

### Health Check
```
GET /health
```

Returns server health status.

### Add Medicine Batch
```
POST /add-medicine
Content-Type: application/json

{
  "batchId": "BATCH001",
  "name": "Aspirin",
  "manufacturer": "PharmaCorp",
  "mfgDate": "2024-01-15",
  "expDate": "2026-01-15",
  "owner": "Manufacturer_A"
}
```

### Get Batch History
```
GET /history/:id
```

Returns complete transaction history for a batch.

## Project Structure

```
api/
├── src/
│   ├── server.js              # Express app setup
│   ├── fabricClient.js        # Fabric Gateway SDK client
│   ├── routes/
│   │   └── medicine.js        # Medicine endpoints
│   └── middleware/
│       └── errorHandler.js    # Error handling
├── wallet/                     # Identity credentials (gitignored)
├── test/                       # Unit and integration tests
├── connection-profile.json     # Fabric network config
├── .env                        # Environment variables (gitignored)
├── .env.example               # Example environment config
└── package.json
```

## Testing

### Run all tests
```bash
npm test
```

### Run tests in watch mode
```bash
npm run test:watch
```

### Run linter
```bash
npm run lint
```

## Error Handling

The API returns structured JSON error responses:

- `400 Bad Request`: Invalid input or business logic errors
- `404 Not Found`: Resource not found
- `503 Service Unavailable`: Blockchain network unavailable
- `500 Internal Server Error`: Unexpected server errors

## Development

This API server uses:
- **Express.js 4.x** for REST API framework
- **Fabric Gateway SDK** for blockchain interaction (not deprecated fabric-network)
- **dotenv** for environment configuration
- **CORS** for cross-origin requests
- **Jest** for testing

## ARM64 Compatibility

This server is fully compatible with ARM64 architecture (M3 MacBook) and uses native ARM64 Node.js runtime.

## License

Apache-2.0
