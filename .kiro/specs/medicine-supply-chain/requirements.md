# Requirements Document

## Introduction

The Medicine Supply Chain system is a blockchain-based solution built on Hyperledger Fabric that provides transparent tracking and verification of medicine batches throughout the supply chain. The system enables stakeholders to register medicine batches, transfer ownership between parties, and maintain an immutable audit trail of all transactions. This ensures authenticity, prevents counterfeiting, and provides complete visibility into the medicine distribution process.

## Glossary

- **Chaincode**: The smart contract component that executes on the Hyperledger Fabric blockchain network
- **Medicine_Batch**: A unique collection of medicine units identified by a batch ID, containing metadata such as name, manufacturer, manufacturing date, and expiry date
- **Ownership_Transfer**: The process of changing custody of a Medicine_Batch from one party to another, recorded on the blockchain
- **Ledger**: The immutable blockchain database that stores all Medicine_Batch records and transactions
- **API_Server**: The Express.js backend service that interfaces between the Frontend and the Chaincode using Fabric Gateway SDK
- **Frontend**: The React-based user interface for interacting with the supply chain system
- **Identity_Management**: The system for enrolling administrators and registering users with the Fabric Certificate Authority
- **Audit_Trail**: The complete history of all transactions and ownership changes for a Medicine_Batch
- **Fabric_Gateway_SDK**: The client library for connecting to and interacting with the Hyperledger Fabric network

## Requirements

### Requirement 1: Ledger Initialization

**User Story:** As a system administrator, I want to initialize the blockchain ledger, so that the network is ready to store medicine batch records.

#### Acceptance Criteria

1. WHEN the Chaincode is deployed, THE Chaincode SHALL initialize the Ledger with an empty state
2. THE Chaincode SHALL support Hyperledger Fabric version 2.5 or higher
3. THE Chaincode SHALL be implemented in Node.js
4. THE Chaincode SHALL be compatible with ARM64 architecture (M3 MacBook)

### Requirement 2: Medicine Batch Creation

**User Story:** As a manufacturer, I want to register a new medicine batch on the blockchain, so that its authenticity can be verified throughout the supply chain.

#### Acceptance Criteria

1. WHEN a valid medicine batch request is received, THE Chaincode SHALL create a Medicine_Batch record on the Ledger
2. THE Medicine_Batch SHALL contain a unique batch identifier
3. THE Medicine_Batch SHALL contain the medicine name
4. THE Medicine_Batch SHALL contain the manufacturer name
5. THE Medicine_Batch SHALL contain the manufacturing date
6. THE Medicine_Batch SHALL contain the expiry date
7. THE Medicine_Batch SHALL contain the current owner identifier
8. IF a Medicine_Batch with the same identifier already exists, THEN THE Chaincode SHALL reject the creation request with a descriptive error
9. WHEN a Medicine_Batch is created, THE Chaincode SHALL record the creation timestamp

### Requirement 3: Ownership Transfer

**User Story:** As a supply chain participant, I want to transfer ownership of a medicine batch to another party, so that custody changes are recorded on the blockchain.

#### Acceptance Criteria

1. WHEN a valid ownership transfer request is received, THE Chaincode SHALL update the owner field of the Medicine_Batch
2. THE Chaincode SHALL verify that the Medicine_Batch exists before processing the transfer
3. IF the Medicine_Batch does not exist, THEN THE Chaincode SHALL reject the transfer request with a descriptive error
4. WHEN an Ownership_Transfer is completed, THE Chaincode SHALL record the transfer timestamp
5. THE Chaincode SHALL record the previous owner and new owner in the transaction history

### Requirement 4: Medicine Batch History Query

**User Story:** As a supply chain auditor, I want to retrieve the complete history of a medicine batch, so that I can verify its authenticity and track its journey through the supply chain.

#### Acceptance Criteria

1. WHEN a history query is received with a valid batch identifier, THE Chaincode SHALL return the complete Audit_Trail for that Medicine_Batch
2. THE Audit_Trail SHALL include all creation and Ownership_Transfer transactions in chronological order
3. THE Audit_Trail SHALL include transaction timestamps
4. THE Audit_Trail SHALL include transaction identifiers
5. IF the Medicine_Batch does not exist, THEN THE Chaincode SHALL return an empty history with a descriptive message

### Requirement 5: API Server Implementation

**User Story:** As a frontend developer, I want a REST API to interact with the blockchain, so that users can access the supply chain system through a web interface.

#### Acceptance Criteria

1. THE API_Server SHALL be implemented using Express.js
2. THE API_Server SHALL use the Fabric_Gateway_SDK to communicate with the Chaincode
3. THE API_Server SHALL provide an endpoint to add medicine batches
4. THE API_Server SHALL provide an endpoint to retrieve medicine batch history
5. THE API_Server SHALL handle connection errors with the Fabric network gracefully
6. WHEN the API_Server receives invalid input, THE API_Server SHALL return appropriate HTTP error codes with descriptive messages
7. THE API_Server SHALL be compatible with ARM64 architecture (M3 MacBook)

### Requirement 6: Add Medicine Endpoint

**User Story:** As a frontend application, I want to submit new medicine batches via API, so that users can register medicines through the web interface.

#### Acceptance Criteria

1. THE API_Server SHALL expose a POST endpoint at /add-medicine
2. WHEN a POST request is received at /add-medicine, THE API_Server SHALL invoke the Chaincode to create a Medicine_Batch
3. THE endpoint SHALL accept JSON payload containing batch ID, medicine name, manufacturer, manufacturing date, expiry date, and owner
4. WHEN the Medicine_Batch is successfully created, THE API_Server SHALL return HTTP status 200 with a success message
5. IF the Chaincode rejects the request, THEN THE API_Server SHALL return HTTP status 400 with the error message
6. IF the Fabric network is unavailable, THEN THE API_Server SHALL return HTTP status 503 with a descriptive error

### Requirement 7: History Query Endpoint

**User Story:** As a frontend application, I want to retrieve medicine batch history via API, so that users can view the complete audit trail through the web interface.

#### Acceptance Criteria

1. THE API_Server SHALL expose a GET endpoint at /history/:id where :id is the batch identifier
2. WHEN a GET request is received at /history/:id, THE API_Server SHALL invoke the Chaincode to retrieve the Audit_Trail
3. WHEN the history is successfully retrieved, THE API_Server SHALL return HTTP status 200 with the Audit_Trail in JSON format
4. IF the batch identifier is not found, THEN THE API_Server SHALL return HTTP status 404 with a descriptive message
5. IF the Fabric network is unavailable, THEN THE API_Server SHALL return HTTP status 503 with a descriptive error

### Requirement 8: Identity Management

**User Story:** As a system administrator, I want to enroll administrators and register users with the Fabric Certificate Authority, so that authorized parties can interact with the blockchain network.

#### Acceptance Criteria

1. THE Identity_Management SHALL provide a script to enroll an admin user
2. THE Identity_Management SHALL provide a script to register application users
3. WHEN the admin enrollment script is executed, THE Identity_Management SHALL connect to the Fabric Certificate Authority and obtain admin credentials
4. WHEN the user registration script is executed, THE Identity_Management SHALL register a new user with the Fabric Certificate Authority
5. THE Identity_Management SHALL store credentials in a secure wallet directory
6. IF enrollment or registration fails, THEN THE Identity_Management SHALL provide descriptive error messages

### Requirement 9: Frontend Dashboard

**User Story:** As a supply chain user, I want a web dashboard to register medicine batches, so that I can easily add new medicines to the blockchain.

#### Acceptance Criteria

1. THE Frontend SHALL be implemented using React
2. THE Frontend SHALL provide a form to register new Medicine_Batch records
3. THE form SHALL include input fields for batch ID, medicine name, manufacturer, manufacturing date, expiry date, and owner
4. WHEN the user submits the form, THE Frontend SHALL send a POST request to the API_Server /add-medicine endpoint
5. WHEN the Medicine_Batch is successfully created, THE Frontend SHALL display a success message to the user
6. IF the creation fails, THEN THE Frontend SHALL display the error message to the user
7. THE Frontend SHALL validate that all required fields are filled before submission
8. THE Frontend SHALL validate that the expiry date is after the manufacturing date

### Requirement 10: Frontend History Search

**User Story:** As a supply chain user, I want to search for medicine batches and view their complete history, so that I can verify authenticity and track the supply chain journey.

#### Acceptance Criteria

1. THE Frontend SHALL provide a search bar to query Medicine_Batch history by batch identifier
2. WHEN the user enters a batch identifier and submits the search, THE Frontend SHALL send a GET request to the API_Server /history/:id endpoint
3. WHEN the Audit_Trail is successfully retrieved, THE Frontend SHALL display all transactions in chronological order
4. THE Frontend SHALL display transaction timestamps in a human-readable format
5. THE Frontend SHALL display owner information for each transaction
6. IF the batch identifier is not found, THEN THE Frontend SHALL display a message indicating no records were found
7. IF the API request fails, THEN THE Frontend SHALL display an error message to the user

### Requirement 11: ARM64 Architecture Compatibility

**User Story:** As a developer using an M3 MacBook, I want the entire system to run natively on ARM64 architecture, so that I can develop and test without compatibility issues.

#### Acceptance Criteria

1. THE Chaincode SHALL execute on ARM64-compatible Hyperledger Fabric Docker images
2. THE API_Server SHALL run natively on ARM64 Node.js runtime
3. THE Frontend SHALL build and run on ARM64 architecture
4. THE system documentation SHALL include instructions for setting up Hyperledger Fabric on ARM64 (M3 MacBook)
5. ALL dependencies SHALL be compatible with ARM64 architecture

### Requirement 12: Modern Fabric Patterns

**User Story:** As a blockchain developer, I want the system to use Hyperledger Fabric v2.5+ patterns and best practices, so that the implementation is modern, maintainable, and follows current standards.

#### Acceptance Criteria

1. THE Chaincode SHALL use the Fabric Contract API
2. THE API_Server SHALL use the Fabric Gateway SDK (not the deprecated fabric-network package)
3. THE Chaincode SHALL implement proper error handling and return structured error responses
4. THE API_Server SHALL use connection profiles to configure Fabric network connections
5. THE system SHALL use the latest stable versions of Hyperledger Fabric dependencies
