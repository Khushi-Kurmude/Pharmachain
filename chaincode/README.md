# Medicine Supply Chain Chaincode

This directory contains the Hyperledger Fabric chaincode (smart contract) for the Medicine Supply Chain system.

## Overview

The chaincode provides functionality to:
- Create new medicine batches with complete metadata
- Transfer ownership between supply chain participants
- Query batch information
- Retrieve complete transaction history for audit trails

## Prerequisites

- Node.js 18+ (ARM64 compatible for M3 MacBook)
- Hyperledger Fabric 2.5+
- npm or yarn

## Installation

```bash
npm install
```

## Project Structure

```
chaincode/
├── lib/
│   └── medicineContract.js    # Main contract implementation
├── test/
│   ├── unit/                  # Unit tests
│   │   └── medicineContract.test.js
│   └── properties/            # Property-based tests
│       └── batchCreation.property.test.js
├── index.js                   # Contract export
├── package.json               # Dependencies
├── jest.config.js             # Jest configuration
└── .eslintrc.js              # ESLint configuration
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

### Run property-based tests only
```bash
npm run test:properties
```

### Run linter
```bash
npm run lint
```

## Contract Methods

### InitLedger
Initialize the ledger when chaincode is instantiated.

### CreateBatch
Create a new medicine batch on the blockchain.

**Parameters:**
- `batchId` (string): Unique batch identifier
- `name` (string): Medicine name
- `manufacturer` (string): Manufacturer name
- `mfgDate` (string): Manufacturing date (ISO 8601)
- `expDate` (string): Expiry date (ISO 8601)
- `owner` (string): Current owner identifier

### TransferOwnership
Transfer ownership of a medicine batch to another party.

**Parameters:**
- `batchId` (string): Batch identifier
- `newOwner` (string): New owner identifier

### QueryBatch
Query information about a specific medicine batch.

**Parameters:**
- `batchId` (string): Batch identifier

### GetHistory
Retrieve complete transaction history for a batch.

**Parameters:**
- `batchId` (string): Batch identifier

### BatchExists
Check if a batch exists in the ledger.

**Parameters:**
- `batchId` (string): Batch identifier

## Development

This chaincode uses:
- **Fabric Contract API** for smart contract development
- **Jest** for unit testing
- **fast-check** for property-based testing
- **ESLint** for code quality

## Deployment

The chaincode is designed to be deployed on Hyperledger Fabric 2.5+ networks with ARM64 compatibility for M3 MacBook development environments.

Deployment instructions will be provided in the main project README.

## License

Apache-2.0
