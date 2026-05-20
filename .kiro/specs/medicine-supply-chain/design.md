# Design Document: Medicine Supply Chain

## Overview

The Medicine Supply Chain system is a three-tier blockchain application built on Hyperledger Fabric v2.5+ that provides transparent, immutable tracking of medicine batches throughout the supply chain. The architecture consists of:

1. **Chaincode Layer**: Node.js smart contracts implementing business logic for medicine batch management
2. **API Layer**: Express.js REST API using Fabric Gateway SDK for blockchain interaction
3. **Frontend Layer**: React web application providing user interface for supply chain operations

The system enables manufacturers to register medicine batches, facilitates ownership transfers between supply chain participants, and provides complete audit trails for verification and compliance purposes. All operations are recorded on the Hyperledger Fabric blockchain, ensuring data immutability and transparency.

### Key Design Goals

- **Immutability**: All medicine batch records and ownership transfers are permanently recorded on the blockchain
- **Traceability**: Complete audit trail from manufacturer to end recipient
- **Authenticity**: Cryptographic verification of all transactions through Fabric's identity management
- **ARM64 Compatibility**: Native support for M3 MacBook development environment
- **Modern Patterns**: Use of Fabric v2.5+ Contract API and Gateway SDK

## Architecture

### System Architecture Diagram

```mermaid
graph TB
    subgraph "Frontend Layer"
        UI[React Application]
    end
    
    subgraph "API Layer"
        API[Express.js Server]
        GW[Fabric Gateway SDK]
        Wallet[Identity Wallet]
    end
    
    subgraph "Blockchain Layer"
        Peer[Fabric Peer]
        CC[Medicine Chaincode]
        Ledger[(World State + Blockchain)]
        CA[Certificate Authority]
    end
    
    UI -->|HTTP/REST| API
    API --> GW
    GW -->|gRPC| Peer
    Peer --> CC
    CC --> Ledger
    API --> Wallet
    Wallet -.->|Enrollment| CA
    
    style UI fill:#e1f5ff
    style API fill:#fff4e1
    style CC fill:#e8f5e9
    style Ledger fill:#f3e5f5
```

### Component Interaction Flow

**Medicine Batch Registration Flow:**
```mermaid
sequenceDiagram
    participant User
    participant Frontend
    participant API
    participant Gateway
    participant Chaincode
    participant Ledger
    
    User->>Frontend: Submit batch form
    Frontend->>Frontend: Validate inputs
    Frontend->>API: POST /add-medicine
    API->>Gateway: submitTransaction("CreateBatch")
    Gateway->>Chaincode: Invoke CreateBatch
    Chaincode->>Chaincode: Validate batch data
    Chaincode->>Ledger: PutState(batchId, data)
    Ledger-->>Chaincode: Success
    Chaincode-->>Gateway: Return success
    Gateway-->>API: Transaction result
    API-->>Frontend: HTTP 200 + success message
    Frontend-->>User: Display success
```

**History Query Flow:**
```mermaid
sequenceDiagram
    participant User
    participant Frontend
    participant API
    participant Gateway
    participant Chaincode
    participant Ledger
    
    User->>Frontend: Enter batch ID
    Frontend->>API: GET /history/:id
    API->>Gateway: evaluateTransaction("GetHistory")
    Gateway->>Chaincode: Query GetHistory
    Chaincode->>Ledger: GetHistoryForKey(batchId)
    Ledger-->>Chaincode: Transaction history
    Chaincode-->>Gateway: Formatted history
    Gateway-->>API: History data
    API-->>Frontend: HTTP 200 + JSON history
    Frontend-->>User: Display timeline
```

### Technology Stack

| Layer | Technology | Version | Purpose |
|-------|-----------|---------|---------|
| Blockchain | Hyperledger Fabric | 2.5+ | Distributed ledger platform |
| Chaincode | Node.js | 18+ | Smart contract runtime |
| Chaincode Framework | Fabric Contract API | Latest | Smart contract development |
| API Server | Express.js | 4.x | REST API framework |
| Fabric Client | Fabric Gateway SDK | Latest | Blockchain interaction |
| Frontend | React | 18+ | User interface |
| Identity | Fabric CA | 1.5+ | Certificate authority |
| Architecture | ARM64 | Native | M3 MacBook compatibility |

## Components and Interfaces

### 1. Chaincode Component

**File Structure:**
```
chaincode/
├── lib/
│   └── medicineContract.js    # Main contract implementation
├── index.js                    # Contract export
└── package.json                # Dependencies
```

**MedicineContract Class:**

```javascript
class MedicineContract extends Contract {
    
    // Initialize ledger (called on instantiation)
    async InitLedger(ctx) { }
    
    // Create a new medicine batch
    async CreateBatch(ctx, batchId, name, manufacturer, mfgDate, expDate, owner) { }
    
    // Transfer ownership of a batch
    async TransferOwnership(ctx, batchId, newOwner) { }
    
    // Query a specific batch
    async QueryBatch(ctx, batchId) { }
    
    // Get complete history of a batch
    async GetHistory(ctx, batchId) { }
    
    // Check if batch exists
    async BatchExists(ctx, batchId) { }
}
```

**Interface Specifications:**

**CreateBatch**
- **Input**: `batchId` (string), `name` (string), `manufacturer` (string), `mfgDate` (ISO date string), `expDate` (ISO date string), `owner` (string)
- **Output**: Success message or error
- **Side Effects**: Creates new batch record in world state
- **Errors**: Throws if batch already exists

**TransferOwnership**
- **Input**: `batchId` (string), `newOwner` (string)
- **Output**: Success message or error
- **Side Effects**: Updates owner field in batch record
- **Errors**: Throws if batch doesn't exist

**QueryBatch**
- **Input**: `batchId` (string)
- **Output**: Medicine batch object (JSON)
- **Side Effects**: None (read-only)
- **Errors**: Throws if batch doesn't exist

**GetHistory**
- **Input**: `batchId` (string)
- **Output**: Array of transaction records with timestamps
- **Side Effects**: None (read-only)
- **Errors**: Returns empty array if batch doesn't exist

### 2. API Server Component

**File Structure:**
```
api/
├── src/
│   ├── server.js              # Express app setup
│   ├── fabricClient.js        # Gateway SDK connection
│   ├── routes/
│   │   └── medicine.js        # Medicine endpoints
│   └── middleware/
│       └── errorHandler.js    # Error handling
├── wallet/                     # Identity credentials
├── connection-profile.json     # Fabric network config
└── package.json
```

**REST API Endpoints:**

**POST /add-medicine**
- **Request Body**:
  ```json
  {
    "batchId": "BATCH001",
    "name": "Aspirin",
    "manufacturer": "PharmaCorp",
    "mfgDate": "2024-01-15",
    "expDate": "2026-01-15",
    "owner": "Manufacturer_A"
  }
  ```
- **Success Response**: `200 OK`
  ```json
  {
    "success": true,
    "message": "Medicine batch created successfully",
    "batchId": "BATCH001"
  }
  ```
- **Error Responses**:
  - `400 Bad Request`: Invalid input or batch already exists
  - `503 Service Unavailable`: Fabric network unavailable

**GET /history/:id**
- **URL Parameter**: `id` - batch identifier
- **Success Response**: `200 OK`
  ```json
  {
    "batchId": "BATCH001",
    "history": [
      {
        "txId": "abc123...",
        "timestamp": "2024-01-15T10:30:00Z",
        "isDelete": false,
        "value": {
          "batchId": "BATCH001",
          "name": "Aspirin",
          "manufacturer": "PharmaCorp",
          "mfgDate": "2024-01-15",
          "expDate": "2026-01-15",
          "owner": "Manufacturer_A"
        }
      }
    ]
  }
  ```
- **Error Responses**:
  - `404 Not Found`: Batch ID not found
  - `503 Service Unavailable`: Fabric network unavailable

**FabricClient Module:**

```javascript
class FabricClient {
    constructor(connectionProfile, walletPath)
    
    async connect(identity, channelName, chaincodeName)
    
    async submitTransaction(functionName, ...args)
    
    async evaluateTransaction(functionName, ...args)
    
    async disconnect()
}
```

### 3. Frontend Component

**File Structure:**
```
frontend/
├── src/
│   ├── App.js                 # Main application
│   ├── components/
│   │   ├── AddMedicine.js     # Registration form
│   │   ├── SearchHistory.js   # History search
│   │   └── HistoryTimeline.js # Transaction display
│   ├── services/
│   │   └── apiService.js      # API client
│   └── utils/
│       └── validation.js      # Form validation
└── package.json
```

**Component Specifications:**

**AddMedicine Component**
- **Props**: None
- **State**: Form fields (batchId, name, manufacturer, mfgDate, expDate, owner), loading, error, success
- **Methods**:
  - `handleSubmit()`: Validates and submits form
  - `validateForm()`: Client-side validation
  - `resetForm()`: Clears form after success
- **Validation Rules**:
  - All fields required
  - Expiry date must be after manufacturing date
  - Batch ID must be alphanumeric

**SearchHistory Component**
- **Props**: None
- **State**: batchId, history, loading, error
- **Methods**:
  - `handleSearch()`: Fetches history from API
  - `formatTimestamp()`: Converts ISO to readable format

**HistoryTimeline Component**
- **Props**: `history` (array of transactions)
- **Renders**: Chronological list of transactions with timestamps and owner information

### 4. Identity Management Component

**File Structure:**
```
api/
├── enrollAdmin.js             # Admin enrollment script
├── registerUser.js            # User registration script
└── wallet/                    # Credential storage
```

**enrollAdmin.js**
- Connects to Fabric CA
- Enrolls admin identity
- Stores credentials in wallet
- Usage: `node enrollAdmin.js`

**registerUser.js**
- Requires admin credentials
- Registers new user with CA
- Stores user credentials in wallet
- Usage: `node registerUser.js <username>`

## Data Models

### Medicine Batch (World State)

```javascript
{
  "batchId": "string",           // Unique identifier (primary key)
  "name": "string",              // Medicine name
  "manufacturer": "string",      // Manufacturer name
  "mfgDate": "string",          // ISO 8601 date
  "expDate": "string",          // ISO 8601 date
  "owner": "string",            // Current owner identifier
  "createdAt": "string",        // ISO 8601 timestamp
  "updatedAt": "string"         // ISO 8601 timestamp
}
```

**Constraints:**
- `batchId`: Must be unique across the ledger
- `mfgDate` and `expDate`: Must be valid ISO 8601 date strings
- `expDate`: Must be after `mfgDate`
- All fields are required (no null values)

### Transaction History Record

```javascript
{
  "txId": "string",             // Transaction ID from Fabric
  "timestamp": "string",        // ISO 8601 timestamp
  "isDelete": boolean,          // Deletion flag
  "value": MedicineBatch        // Batch state at this transaction
}
```

### API Request/Response Models

**AddMedicineRequest:**
```typescript
interface AddMedicineRequest {
  batchId: string;
  name: string;
  manufacturer: string;
  mfgDate: string;        // YYYY-MM-DD format
  expDate: string;        // YYYY-MM-DD format
  owner: string;
}
```

**ApiResponse:**
```typescript
interface ApiResponse {
  success: boolean;
  message: string;
  data?: any;
  error?: string;
}
```

## Correctness Properties

*A property is a characteristic or behavior that should hold true across all valid executions of a system—essentially, a formal statement about what the system should do. Properties serve as the bridge between human-readable specifications and machine-verifiable correctness guarantees.*

Before defining the correctness properties, I need to analyze the acceptance criteria to determine which are testable as properties.



### Property 1: Batch Creation Completeness

*For any* valid medicine batch data (batchId, name, manufacturer, mfgDate, expDate, owner), when CreateBatch is invoked, the resulting batch record SHALL contain all input fields with matching values, include a valid createdAt timestamp, and be retrievable via QueryBatch.

**Validates: Requirements 2.1, 2.2, 2.3, 2.4, 2.5, 2.6, 2.7, 2.9**

### Property 2: Batch Uniqueness Enforcement

*For any* batch identifier, if a Medicine_Batch with that identifier already exists in the ledger, then attempting to create another batch with the same identifier SHALL fail with a descriptive error, and the original batch SHALL remain unchanged.

**Validates: Requirements 2.8**

### Property 3: Ownership Transfer Updates Owner

*For any* existing Medicine_Batch and any new owner identifier, when TransferOwnership is invoked, the batch's owner field SHALL be updated to the new owner value, and the batch SHALL remain retrievable with all other fields unchanged.

**Validates: Requirements 3.1**

### Property 4: Transfer Validation

*For any* non-existent batch identifier, attempting to invoke TransferOwnership SHALL fail with a descriptive error indicating the batch does not exist.

**Validates: Requirements 3.2, 3.3**

### Property 5: Transfer History Recording

*For any* ownership transfer operation, the transaction history SHALL include a record with a valid timestamp, the transaction ID, and the batch state showing the new owner, such that querying the history reveals both the previous and new owner across consecutive records.

**Validates: Requirements 3.4, 3.5**

### Property 6: Complete History Retrieval

*For any* Medicine_Batch that has undergone one or more transactions (creation, transfers), invoking GetHistory SHALL return all transaction records in chronological order, where each record includes a transaction ID, timestamp, and the batch state at that point in time.

**Validates: Requirements 4.1, 4.2, 4.3, 4.4**

### Property 7: Empty History for Non-Existent Batch

*For any* batch identifier that does not exist in the ledger, invoking GetHistory SHALL return an empty history array without throwing an error.

**Validates: Requirements 4.5**

### Property 8: API Input Validation

*For any* invalid input payload sent to the API endpoints (missing required fields, invalid data types, or malformed data), the API SHALL return HTTP status 400 with a descriptive error message, and no transaction SHALL be submitted to the blockchain.

**Validates: Requirements 5.6**

### Property 9: API Batch Creation Round-Trip

*For any* valid medicine batch payload sent to POST /add-medicine, the API SHALL return HTTP status 200 with a success message, and subsequently querying the batch via the chaincode SHALL return a batch record matching the original payload.

**Validates: Requirements 6.2, 6.3, 6.4**

### Property 10: API Duplicate Rejection

*For any* batch identifier that already exists, sending a POST request to /add-medicine with that identifier SHALL return HTTP status 400 with an error message indicating the batch already exists.

**Validates: Requirements 6.5**

### Property 11: API History Query Success

*For any* existing batch identifier, sending a GET request to /history/:id SHALL return HTTP status 200 with a JSON response containing the complete transaction history in the expected format.

**Validates: Requirements 7.2, 7.3**

### Property 12: API History Not Found

*For any* non-existent batch identifier, sending a GET request to /history/:id SHALL return HTTP status 404 with a descriptive message indicating the batch was not found.

**Validates: Requirements 7.4**

### Property 13: Frontend Form Submission Behavior

*For any* valid form input in the AddMedicine component, submitting the form SHALL send a POST request to /add-medicine with the correct payload structure, and upon receiving a success response, SHALL display a success message and clear the form fields.

**Validates: Requirements 9.4, 9.5**

### Property 14: Frontend Error Display

*For any* error response received from the API (4xx or 5xx status codes), the Frontend SHALL display the error message to the user in a visible manner.

**Validates: Requirements 9.6, 10.7**

### Property 15: Frontend Required Field Validation

*For any* form submission attempt where one or more required fields (batchId, name, manufacturer, mfgDate, expDate, owner) are empty, the Frontend SHALL prevent submission and display validation errors.

**Validates: Requirements 9.7**

### Property 16: Frontend Date Validation

*For any* form input where the expiry date is not after the manufacturing date, the Frontend SHALL prevent submission and display a validation error indicating the date constraint violation.

**Validates: Requirements 9.8**

### Property 17: Frontend History Search Behavior

*For any* batch identifier entered in the search component, submitting the search SHALL send a GET request to /history/:id, and upon receiving a successful response, SHALL display all transactions in chronological order with formatted timestamps and owner information for each transaction.

**Validates: Requirements 10.2, 10.3, 10.4, 10.5**

### Property 18: Frontend Not Found Handling

*For any* history search that returns HTTP status 404, the Frontend SHALL display a message indicating no records were found for the given batch identifier.

**Validates: Requirements 10.6**

### Property 19: Structured Error Responses

*For any* error condition in the chaincode (validation failures, non-existent resources, duplicate keys), the chaincode SHALL throw an error with a structured message that includes sufficient context for debugging and user feedback.

**Validates: Requirements 12.3**

## Error Handling

### Chaincode Error Handling

**Error Categories:**

1. **Validation Errors**
   - Missing required parameters
   - Invalid date formats
   - Empty or null values
   - **Response**: Throw Error with descriptive message
   - **Example**: `throw new Error('Batch ID is required')`

2. **Business Logic Errors**
   - Duplicate batch ID
   - Non-existent batch for transfer/query
   - **Response**: Throw Error with descriptive message
   - **Example**: `throw new Error('Batch ${batchId} already exists')`

3. **Data Integrity Errors**
   - Expiry date before manufacturing date
   - Invalid ownership transfer
   - **Response**: Throw Error with descriptive message
   - **Example**: `throw new Error('Expiry date must be after manufacturing date')`

**Error Handling Pattern:**

```javascript
async CreateBatch(ctx, batchId, name, manufacturer, mfgDate, expDate, owner) {
    // Input validation
    if (!batchId || !name || !manufacturer || !mfgDate || !expDate || !owner) {
        throw new Error('All fields are required');
    }
    
    // Business logic validation
    const exists = await this.BatchExists(ctx, batchId);
    if (exists) {
        throw new Error(`Batch ${batchId} already exists`);
    }
    
    // Data integrity validation
    if (new Date(expDate) <= new Date(mfgDate)) {
        throw new Error('Expiry date must be after manufacturing date');
    }
    
    // Proceed with creation
    // ...
}
```

### API Error Handling

**Error Mapping:**

| Scenario | HTTP Status | Response Format |
|----------|-------------|-----------------|
| Invalid input | 400 Bad Request | `{ success: false, error: "description" }` |
| Chaincode rejection | 400 Bad Request | `{ success: false, error: "chaincode error message" }` |
| Batch not found | 404 Not Found | `{ success: false, error: "Batch not found" }` |
| Network unavailable | 503 Service Unavailable | `{ success: false, error: "Blockchain network unavailable" }` |
| Internal server error | 500 Internal Server Error | `{ success: false, error: "Internal server error" }` |

**Error Handling Middleware:**

```javascript
// errorHandler.js
function errorHandler(err, req, res, next) {
    console.error('Error:', err);
    
    // Fabric Gateway errors
    if (err.message.includes('UNAVAILABLE')) {
        return res.status(503).json({
            success: false,
            error: 'Blockchain network unavailable'
        });
    }
    
    // Chaincode errors (business logic)
    if (err.details && err.details.includes('already exists')) {
        return res.status(400).json({
            success: false,
            error: err.message
        });
    }
    
    // Validation errors
    if (err.name === 'ValidationError') {
        return res.status(400).json({
            success: false,
            error: err.message
        });
    }
    
    // Default error
    res.status(500).json({
        success: false,
        error: 'Internal server error'
    });
}
```

### Frontend Error Handling

**Error Display Strategy:**

1. **Form Validation Errors**: Display inline below each field
2. **API Errors**: Display in alert/notification component at top of form
3. **Network Errors**: Display global error message with retry option

**Error State Management:**

```javascript
const [error, setError] = useState(null);
const [fieldErrors, setFieldErrors] = useState({});

// Clear errors on input change
const handleInputChange = (field, value) => {
    setFieldErrors(prev => ({ ...prev, [field]: null }));
    setError(null);
};

// Display API errors
const handleApiError = (errorMessage) => {
    setError(errorMessage);
    // Auto-clear after 5 seconds
    setTimeout(() => setError(null), 5000);
};
```

## Testing Strategy

### Overview

The Medicine Supply Chain system requires a comprehensive testing strategy that combines multiple testing approaches to ensure correctness, reliability, and maintainability. Given the nature of blockchain applications, we will employ:

1. **Property-Based Testing**: For universal correctness properties across all layers
2. **Unit Testing**: For specific examples, edge cases, and component behavior
3. **Integration Testing**: For blockchain network interaction and end-to-end flows
4. **Smoke Testing**: For environment compatibility and deployment verification

### Property-Based Testing

**Framework Selection:**
- **Chaincode & API**: Use `fast-check` (JavaScript/Node.js property-based testing library)
- **Frontend**: Use `fast-check` with React Testing Library

**Configuration:**
- Minimum 100 iterations per property test
- Each test must reference its design document property using a comment tag
- Tag format: `// Feature: medicine-supply-chain, Property {number}: {property_text}`

**Test Organization:**

```
chaincode/
└── test/
    ├── properties/
    │   ├── batchCreation.property.test.js
    │   ├── ownershipTransfer.property.test.js
    │   └── historyQuery.property.test.js
    └── unit/
        └── medicineContract.test.js

api/
└── test/
    ├── properties/
    │   ├── addMedicine.property.test.js
    │   └── historyQuery.property.test.js
    ├── unit/
    │   └── fabricClient.test.js
    └── integration/
        └── endToEnd.test.js

frontend/
└── src/
    └── __tests__/
        ├── properties/
        │   ├── AddMedicine.property.test.js
        │   └── SearchHistory.property.test.js
        └── unit/
            ├── AddMedicine.test.js
            └── SearchHistory.test.js
```

**Example Property Test Structure:**

```javascript
// chaincode/test/properties/batchCreation.property.test.js
const fc = require('fast-check');
const { Context } = require('fabric-contract-api');
const { MedicineContract } = require('../../lib/medicineContract');

describe('Medicine Batch Creation Properties', () => {
    
    // Feature: medicine-supply-chain, Property 1: Batch Creation Completeness
    it('should create complete batch records for any valid input', async () => {
        await fc.assert(
            fc.asyncProperty(
                fc.string({ minLength: 1, maxLength: 50 }), // batchId
                fc.string({ minLength: 1, maxLength: 100 }), // name
                fc.string({ minLength: 1, maxLength: 100 }), // manufacturer
                fc.date(), // mfgDate
                fc.date(), // expDate (will filter for valid dates)
                fc.string({ minLength: 1, maxLength: 50 }), // owner
                async (batchId, name, manufacturer, mfgDate, expDate, owner) => {
                    // Filter: expDate must be after mfgDate
                    fc.pre(expDate > mfgDate);
                    
                    const contract = new MedicineContract();
                    const ctx = createMockContext();
                    
                    // Create batch
                    await contract.CreateBatch(
                        ctx,
                        batchId,
                        name,
                        manufacturer,
                        mfgDate.toISOString(),
                        expDate.toISOString(),
                        owner
                    );
                    
                    // Query batch
                    const result = await contract.QueryBatch(ctx, batchId);
                    const batch = JSON.parse(result);
                    
                    // Verify all fields match
                    expect(batch.batchId).toBe(batchId);
                    expect(batch.name).toBe(name);
                    expect(batch.manufacturer).toBe(manufacturer);
                    expect(batch.owner).toBe(owner);
                    expect(batch.createdAt).toBeDefined();
                    expect(new Date(batch.createdAt)).toBeInstanceOf(Date);
                }
            ),
            { numRuns: 100 }
        );
    });
    
    // Feature: medicine-supply-chain, Property 2: Batch Uniqueness Enforcement
    it('should reject duplicate batch creation for any batch ID', async () => {
        await fc.assert(
            fc.asyncProperty(
                fc.string({ minLength: 1, maxLength: 50 }), // batchId
                fc.string({ minLength: 1, maxLength: 100 }), // name
                fc.string({ minLength: 1, maxLength: 100 }), // manufacturer
                fc.date(), // mfgDate
                fc.date(), // expDate
                fc.string({ minLength: 1, maxLength: 50 }), // owner
                async (batchId, name, manufacturer, mfgDate, expDate, owner) => {
                    fc.pre(expDate > mfgDate);
                    
                    const contract = new MedicineContract();
                    const ctx = createMockContext();
                    
                    // Create batch first time
                    await contract.CreateBatch(
                        ctx,
                        batchId,
                        name,
                        manufacturer,
                        mfgDate.toISOString(),
                        expDate.toISOString(),
                        owner
                    );
                    
                    // Attempt to create again - should fail
                    await expect(
                        contract.CreateBatch(
                            ctx,
                            batchId,
                            name,
                            manufacturer,
                            mfgDate.toISOString(),
                            expDate.toISOString(),
                            owner
                        )
                    ).rejects.toThrow(/already exists/);
                }
            ),
            { numRuns: 100 }
        );
    });
});
```

### Unit Testing

**Purpose**: Test specific examples, edge cases, and component behavior that complement property tests.

**Focus Areas:**

1. **Chaincode Unit Tests**:
   - Specific date format handling
   - Empty string handling
   - Null value handling
   - Boundary conditions (very long strings, special characters)

2. **API Unit Tests**:
   - Request parsing
   - Response formatting
   - Middleware behavior
   - FabricClient connection management

3. **Frontend Unit Tests**:
   - Component rendering
   - User interaction handling
   - Form validation logic
   - Date formatting utilities

**Example Unit Test:**

```javascript
// chaincode/test/unit/medicineContract.test.js
describe('MedicineContract Unit Tests', () => {
    
    it('should reject batch creation with empty batch ID', async () => {
        const contract = new MedicineContract();
        const ctx = createMockContext();
        
        await expect(
            contract.CreateBatch(ctx, '', 'Aspirin', 'PharmaCorp', '2024-01-01', '2026-01-01', 'Owner1')
        ).rejects.toThrow('All fields are required');
    });
    
    it('should reject batch creation when expiry date equals manufacturing date', async () => {
        const contract = new MedicineContract();
        const ctx = createMockContext();
        const date = '2024-01-01';
        
        await expect(
            contract.CreateBatch(ctx, 'BATCH001', 'Aspirin', 'PharmaCorp', date, date, 'Owner1')
        ).rejects.toThrow('Expiry date must be after manufacturing date');
    });
    
    it('should format history with human-readable timestamps', async () => {
        const contract = new MedicineContract();
        const ctx = createMockContext();
        
        // Create batch
        await contract.CreateBatch(
            ctx,
            'BATCH001',
            'Aspirin',
            'PharmaCorp',
            '2024-01-01',
            '2026-01-01',
            'Owner1'
        );
        
        // Get history
        const history = await contract.GetHistory(ctx, 'BATCH001');
        const records = JSON.parse(history);
        
        expect(records).toHaveLength(1);
        expect(records[0].timestamp).toMatch(/^\d{4}-\d{2}-\d{2}T/);
    });
});
```

### Integration Testing

**Purpose**: Verify interaction with actual Hyperledger Fabric network and end-to-end flows.

**Test Environment**:
- Use Fabric test-network or custom test network
- Deploy chaincode to test network
- Run API server against test network
- Use test identities from test CA

**Integration Test Scenarios**:

1. **Chaincode Deployment**: Verify chaincode deploys successfully on Fabric 2.5+
2. **Identity Enrollment**: Test admin enrollment and user registration
3. **End-to-End Batch Creation**: Create batch via API, verify on blockchain
4. **End-to-End Ownership Transfer**: Transfer ownership via API, verify history
5. **Network Failure Handling**: Simulate network down, verify 503 responses
6. **Concurrent Operations**: Multiple simultaneous batch creations

**Example Integration Test:**

```javascript
// api/test/integration/endToEnd.test.js
describe('End-to-End Integration Tests', () => {
    
    beforeAll(async () => {
        // Start test network
        // Deploy chaincode
        // Start API server
    });
    
    afterAll(async () => {
        // Cleanup test network
    });
    
    it('should create batch via API and retrieve via history endpoint', async () => {
        const batchData = {
            batchId: 'INTEGRATION_TEST_001',
            name: 'Test Medicine',
            manufacturer: 'Test Pharma',
            mfgDate: '2024-01-01',
            expDate: '2026-01-01',
            owner: 'TestOwner'
        };
        
        // Create batch
        const createResponse = await fetch('http://localhost:3000/add-medicine', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(batchData)
        });
        
        expect(createResponse.status).toBe(200);
        const createResult = await createResponse.json();
        expect(createResult.success).toBe(true);
        
        // Query history
        const historyResponse = await fetch(
            `http://localhost:3000/history/${batchData.batchId}`
        );
        
        expect(historyResponse.status).toBe(200);
        const historyResult = await historyResponse.json();
        expect(historyResult.history).toHaveLength(1);
        expect(historyResult.history[0].value.batchId).toBe(batchData.batchId);
    });
});
```

### Smoke Testing

**Purpose**: Verify environment compatibility and basic system functionality.

**Smoke Test Checklist**:

- [ ] Hyperledger Fabric runs on ARM64 (M3 MacBook)
- [ ] Chaincode deploys successfully
- [ ] API server starts without errors
- [ ] Frontend builds and runs
- [ ] Admin enrollment succeeds
- [ ] User registration succeeds
- [ ] Basic batch creation works
- [ ] Basic history query works

**Automation**:

```bash
#!/bin/bash
# smoke-test.sh

echo "Running smoke tests..."

# Test 1: Check Fabric network
docker ps | grep hyperledger || exit 1

# Test 2: Check API server
curl -f http://localhost:3000/health || exit 1

# Test 3: Check frontend
curl -f http://localhost:3001 || exit 1

# Test 4: Create test batch
curl -X POST http://localhost:3000/add-medicine \
  -H "Content-Type: application/json" \
  -d '{"batchId":"SMOKE_TEST","name":"Test","manufacturer":"Test","mfgDate":"2024-01-01","expDate":"2026-01-01","owner":"Test"}' \
  | grep -q "success" || exit 1

echo "All smoke tests passed!"
```

### Test Coverage Goals

| Component | Property Tests | Unit Tests | Integration Tests | Target Coverage |
|-----------|---------------|------------|-------------------|-----------------|
| Chaincode | 7 properties | 15+ unit tests | 5+ scenarios | 90%+ |
| API | 5 properties | 10+ unit tests | 5+ scenarios | 85%+ |
| Frontend | 7 properties | 20+ unit tests | N/A | 80%+ |

### Continuous Integration

**CI Pipeline**:

1. **Lint**: ESLint for code quality
2. **Unit Tests**: Run all unit tests
3. **Property Tests**: Run all property-based tests (100 iterations each)
4. **Integration Tests**: Deploy test network and run integration tests
5. **Smoke Tests**: Run smoke test suite
6. **Coverage Report**: Generate and publish coverage reports

**CI Configuration** (GitHub Actions example):

```yaml
name: CI Pipeline

on: [push, pull_request]

jobs:
  test:
    runs-on: ubuntu-latest
    
    steps:
      - uses: actions/checkout@v3
      
      - name: Setup Node.js
        uses: actions/setup-node@v3
        with:
          node-version: '18'
      
      - name: Install dependencies
        run: |
          cd chaincode && npm install
          cd ../api && npm install
          cd ../frontend && npm install
      
      - name: Run linter
        run: |
          cd chaincode && npm run lint
          cd ../api && npm run lint
          cd ../frontend && npm run lint
      
      - name: Run unit tests
        run: |
          cd chaincode && npm test
          cd ../api && npm test
          cd ../frontend && npm test
      
      - name: Run property tests
        run: |
          cd chaincode && npm run test:properties
          cd ../api && npm run test:properties
          cd ../frontend && npm run test:properties
      
      - name: Setup Fabric test network
        run: ./scripts/setup-test-network.sh
      
      - name: Run integration tests
        run: cd api && npm run test:integration
      
      - name: Run smoke tests
        run: ./scripts/smoke-test.sh
      
      - name: Generate coverage report
        run: npm run coverage:report
```

## Implementation Notes

### ARM64 Compatibility

**Docker Images**:
- Use official Hyperledger Fabric ARM64 images: `hyperledger/fabric-peer:2.5-arm64`
- Verify all Docker images support ARM64 architecture
- Test on M3 MacBook before deployment

**Node.js**:
- Use Node.js 18+ with native ARM64 support
- Verify all npm dependencies are ARM64 compatible
- Use `npm install` without `--platform` flags

**Development Setup**:
```bash
# Verify ARM64 architecture
uname -m  # Should output: arm64

# Use ARM64 Fabric binaries
curl -sSL https://bit.ly/2ysbOFE | bash -s -- 2.5.0 1.5.0 -d -s -- --arch arm64
```

### Fabric Gateway SDK Migration

**Key Differences from Deprecated fabric-network**:

| Aspect | Old (fabric-network) | New (Gateway SDK) |
|--------|---------------------|-------------------|
| Connection | `Gateway.connect()` | `connect()` with gRPC client |
| Identity | `Wallet` class | `Identity` interface |
| Transaction | `contract.submitTransaction()` | `contract.submitAsync()` or `submit()` |
| Query | `contract.evaluateTransaction()` | `contract.evaluate()` |
| Events | `contract.addContractListener()` | `network.getChaincodeEvents()` |

**Migration Example**:

```javascript
// OLD (fabric-network)
const { Gateway, Wallets } = require('fabric-network');
const gateway = new Gateway();
await gateway.connect(ccp, {
    wallet,
    identity: 'user1',
    discovery: { enabled: true, asLocalhost: true }
});

// NEW (Gateway SDK)
const { connect, signers } = require('@hyperledger/fabric-gateway');
const grpcClient = await newGrpcConnection();
const gateway = connect({
    client: grpcClient,
    identity: await newIdentity(),
    signer: await newSigner()
});
```

### Security Considerations

1. **Identity Management**:
   - Store wallet credentials securely (not in version control)
   - Use environment variables for sensitive configuration
   - Implement proper access control for admin operations

2. **Input Validation**:
   - Validate all inputs at API layer before blockchain submission
   - Sanitize user inputs to prevent injection attacks
   - Implement rate limiting on API endpoints

3. **Error Messages**:
   - Don't expose internal system details in error messages
   - Log detailed errors server-side
   - Return generic errors to clients

4. **Network Security**:
   - Use TLS for all Fabric network communication
   - Implement API authentication (JWT, OAuth)
   - Use HTTPS for frontend-API communication

### Performance Considerations

1. **Chaincode Optimization**:
   - Minimize world state reads/writes
   - Use composite keys for efficient queries
   - Avoid large data structures in world state

2. **API Caching**:
   - Cache frequently accessed batch data
   - Implement cache invalidation on updates
   - Use Redis for distributed caching

3. **Frontend Optimization**:
   - Implement pagination for history display
   - Use debouncing for search inputs
   - Lazy load components

### Deployment Architecture

**Production Deployment**:

```mermaid
graph TB
    subgraph "Load Balancer"
        LB[Nginx/ALB]
    end
    
    subgraph "API Tier"
        API1[API Server 1]
        API2[API Server 2]
        API3[API Server 3]
    end
    
    subgraph "Blockchain Network"
        Org1Peer1[Org1 Peer1]
        Org1Peer2[Org1 Peer2]
        Org2Peer1[Org2 Peer1]
        Org2Peer2[Org2 Peer2]
        Orderer[Orderer Cluster]
    end
    
    subgraph "Frontend"
        CDN[CDN/S3]
    end
    
    Users -->|HTTPS| CDN
    CDN -->|API Calls| LB
    LB --> API1
    LB --> API2
    LB --> API3
    API1 --> Org1Peer1
    API2 --> Org1Peer2
    API3 --> Org2Peer1
    Org1Peer1 --> Orderer
    Org1Peer2 --> Orderer
    Org2Peer1 --> Orderer
    Org2Peer2 --> Orderer
```

**Deployment Checklist**:
- [ ] Configure multi-peer redundancy
- [ ] Set up orderer cluster (Raft consensus)
- [ ] Configure TLS certificates
- [ ] Set up monitoring (Prometheus/Grafana)
- [ ] Configure log aggregation (ELK stack)
- [ ] Implement backup strategy for ledger data
- [ ] Set up CI/CD pipeline
- [ ] Configure environment-specific connection profiles

---

**Document Version**: 1.0  
**Last Updated**: 2024  
**Status**: Ready for Review
