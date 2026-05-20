# Implementation Plan: Medicine Supply Chain

## Overview

This implementation plan breaks down the Medicine Supply Chain system into discrete, incremental coding tasks. The system consists of three main components: Chaincode (Node.js smart contracts), API Server (Express.js with Fabric Gateway SDK), and Frontend (React). Each task builds on previous work, with property-based tests integrated throughout to validate correctness properties from the design document.

## Tasks

- [x] 1. Set up Chaincode project structure and core contract skeleton
  - Create chaincode directory structure with lib/, test/, and index.js
  - Initialize package.json with Fabric Contract API dependencies
  - Create MedicineContract class extending Contract with method stubs
  - Set up test framework (Jest) and fast-check for property-based testing
  - _Requirements: 1.2, 1.3, 12.1_

- [x] 2. Implement chaincode batch creation functionality
  - [x] 2.1 Implement CreateBatch method with validation
    - Add input validation for all required fields
    - Implement batch existence check using BatchExists helper
    - Add date validation (expDate must be after mfgDate)
    - Create Medicine_Batch object with timestamps
    - Store batch in world state using PutState
    - _Requirements: 2.1, 2.2, 2.3, 2.4, 2.5, 2.6, 2.7, 2.8, 2.9_
  
  - [ ]* 2.2 Write property test for batch creation completeness
    - **Property 1: Batch Creation Completeness**
    - **Validates: Requirements 2.1, 2.2, 2.3, 2.4, 2.5, 2.6, 2.7, 2.9**
  
  - [ ]* 2.3 Write property test for batch uniqueness enforcement
    - **Property 2: Batch Uniqueness Enforcement**
    - **Validates: Requirements 2.8**
  
  - [ ]* 2.4 Write unit tests for CreateBatch edge cases
    - Test empty string handling for all fields
    - Test null value handling
    - Test date boundary conditions (equal dates, past dates)
    - Test special characters in batch ID and names
    - _Requirements: 2.1, 2.2, 2.3, 2.4, 2.5, 2.6, 2.7, 2.8, 2.9_

- [x] 3. Implement chaincode query functionality
  - [x] 3.1 Implement QueryBatch method
    - Add batch existence validation
    - Retrieve batch from world state using GetState
    - Return formatted JSON response
    - _Requirements: 2.1, 2.2, 2.3, 2.4, 2.5, 2.6, 2.7_
  
  - [x] 3.2 Implement BatchExists helper method
    - Query world state for batch ID
    - Return boolean indicating existence
    - _Requirements: 2.8, 3.2_
  
  - [ ]* 3.3 Write unit tests for QueryBatch
    - Test successful batch retrieval
    - Test non-existent batch error handling
    - Test JSON formatting
    - _Requirements: 2.1, 2.2, 2.3, 2.4, 2.5, 2.6, 2.7_

- [x] 4. Implement chaincode ownership transfer functionality
  - [x] 4.1 Implement TransferOwnership method
    - Validate batch exists before transfer
    - Retrieve current batch state
    - Update owner field with newOwner
    - Update updatedAt timestamp
    - Store updated batch in world state
    - _Requirements: 3.1, 3.2, 3.3_
  
  - [ ]* 4.2 Write property test for ownership transfer updates
    - **Property 3: Ownership Transfer Updates Owner**
    - **Validates: Requirements 3.1**
  
  - [ ]* 4.3 Write property test for transfer validation
    - **Property 4: Transfer Validation**
    - **Validates: Requirements 3.2, 3.3**
  
  - [ ]* 4.4 Write unit tests for TransferOwnership
    - Test successful ownership transfer
    - Test transfer of non-existent batch
    - Test that other fields remain unchanged
    - _Requirements: 3.1, 3.2, 3.3_

- [x] 5. Implement chaincode history query functionality
  - [x] 5.1 Implement GetHistory method
    - Use GetHistoryForKey to retrieve transaction history
    - Iterate through history iterator
    - Format each transaction record with txId, timestamp, and value
    - Return chronologically ordered array
    - Handle non-existent batch (return empty array)
    - _Requirements: 4.1, 4.2, 4.3, 4.4, 4.5_
  
  - [ ]* 5.2 Write property test for complete history retrieval
    - **Property 6: Complete History Retrieval**
    - **Validates: Requirements 4.1, 4.2, 4.3, 4.4**
  
  - [ ]* 5.3 Write property test for transfer history recording
    - **Property 5: Transfer History Recording**
    - **Validates: Requirements 3.4, 3.5**
  
  - [ ]* 5.4 Write property test for empty history on non-existent batch
    - **Property 7: Empty History for Non-Existent Batch**
    - **Validates: Requirements 4.5**
  
  - [ ]* 5.5 Write unit tests for GetHistory
    - Test history formatting with human-readable timestamps
    - Test chronological ordering
    - Test empty history for non-existent batch
    - _Requirements: 4.1, 4.2, 4.3, 4.4, 4.5_

- [x] 6. Implement chaincode InitLedger method
  - Create InitLedger method for ledger initialization
  - Add optional sample data for testing (can be empty for production)
  - _Requirements: 1.1_

- [x] 7. Checkpoint - Ensure chaincode tests pass
  - Ensure all tests pass, ask the user if questions arise.

- [x] 8. Set up API server project structure
  - Create api directory structure with src/, wallet/, and test/
  - Initialize package.json with Express.js and Fabric Gateway SDK dependencies
  - Create server.js with Express app setup
  - Set up environment configuration (.env support)
  - Create connection-profile.json template for Fabric network configuration
  - _Requirements: 5.1, 5.2, 12.2, 12.4_

- [x] 9. Implement Fabric Gateway SDK client
  - [x] 9.1 Create fabricClient.js module
    - Implement FabricClient class with constructor accepting connection profile and wallet path
    - Implement connect method using Fabric Gateway SDK (not deprecated fabric-network)
    - Implement submitTransaction method for write operations
    - Implement evaluateTransaction method for read-only queries
    - Implement disconnect method for cleanup
    - Add error handling for network unavailability
    - _Requirements: 5.2, 5.5, 12.2_
  
  - [ ]* 9.2 Write unit tests for FabricClient
    - Test connection establishment
    - Test transaction submission
    - Test query evaluation
    - Test error handling for network failures
    - _Requirements: 5.2, 5.5_

- [x] 10. Implement identity management scripts
  - [x] 10.1 Create enrollAdmin.js script
    - Connect to Fabric CA
    - Enroll admin identity
    - Store credentials in wallet directory
    - Add error handling with descriptive messages
    - _Requirements: 8.1, 8.3, 8.5, 8.6_
  
  - [x] 10.2 Create registerUser.js script
    - Load admin credentials from wallet
    - Register new user with Fabric CA
    - Store user credentials in wallet directory
    - Add error handling with descriptive messages
    - _Requirements: 8.2, 8.4, 8.5, 8.6_
  
  - [ ]* 10.3 Write unit tests for identity management
    - Test admin enrollment success
    - Test user registration success
    - Test error handling for CA connection failures
    - _Requirements: 8.1, 8.2, 8.3, 8.4, 8.6_

- [x] 11. Implement API error handling middleware
  - Create errorHandler.js middleware
  - Map Fabric Gateway errors to appropriate HTTP status codes
  - Handle chaincode rejection errors (400)
  - Handle network unavailability errors (503)
  - Handle validation errors (400)
  - Return structured JSON error responses
  - _Requirements: 5.6, 6.5, 6.6, 7.4, 7.5, 12.3_

- [x] 12. Implement add-medicine API endpoint
  - [x] 12.1 Create medicine.js routes file
    - Define POST /add-medicine endpoint
    - Add request body validation (all required fields present)
    - Add date validation (expDate after mfgDate)
    - Invoke CreateBatch chaincode function via fabricClient
    - Return success response with batch ID
    - Apply error handling middleware
    - _Requirements: 6.1, 6.2, 6.3, 6.4, 6.5, 6.6_
  
  - [ ]* 12.2 Write property test for API input validation
    - **Property 8: API Input Validation**
    - **Validates: Requirements 5.6**
  
  - [ ]* 12.3 Write property test for API batch creation round-trip
    - **Property 9: API Batch Creation Round-Trip**
    - **Validates: Requirements 6.2, 6.3, 6.4**
  
  - [ ]* 12.4 Write property test for API duplicate rejection
    - **Property 10: API Duplicate Rejection**
    - **Validates: Requirements 6.5**
  
  - [ ]* 12.5 Write unit tests for add-medicine endpoint
    - Test successful batch creation
    - Test missing required fields
    - Test invalid date formats
    - Test duplicate batch ID
    - Test network unavailability
    - _Requirements: 6.1, 6.2, 6.3, 6.4, 6.5, 6.6_

- [x] 13. Implement history query API endpoint
  - [x] 13.1 Add GET /history/:id endpoint to medicine.js routes
    - Extract batch ID from URL parameter
    - Invoke GetHistory chaincode function via fabricClient
    - Return history array in JSON format
    - Handle non-existent batch (404 response)
    - Apply error handling middleware
    - _Requirements: 7.1, 7.2, 7.3, 7.4, 7.5_
  
  - [ ]* 13.2 Write property test for API history query success
    - **Property 11: API History Query Success**
    - **Validates: Requirements 7.2, 7.3**
  
  - [ ]* 13.3 Write property test for API history not found
    - **Property 12: API History Not Found**
    - **Validates: Requirements 7.4**
  
  - [ ]* 13.4 Write unit tests for history endpoint
    - Test successful history retrieval
    - Test non-existent batch ID
    - Test network unavailability
    - Test response format
    - _Requirements: 7.1, 7.2, 7.3, 7.4, 7.5_

- [x] 14. Wire API server components together
  - Import and mount medicine routes in server.js
  - Add error handling middleware to Express app
  - Configure CORS for frontend communication
  - Add health check endpoint
  - Set up server listening on configured port
  - _Requirements: 5.1, 5.2, 5.3, 5.4_

- [ ] 15. Checkpoint - Ensure API tests pass
  - Ensure all tests pass, ask the user if questions arise.

- [x] 16. Set up Frontend project structure
  - Create frontend directory with React app structure
  - Initialize package.json with React and dependencies
  - Set up src/ directory with components/, services/, and utils/ folders
  - Configure proxy for API communication in development
  - _Requirements: 9.1_

- [x] 17. Implement API service client
  - Create apiService.js in services/
  - Implement addMedicine function for POST /add-medicine
  - Implement getHistory function for GET /history/:id
  - Add error handling for network failures
  - Configure base URL from environment variables
  - _Requirements: 9.4, 10.2_

- [x] 18. Implement form validation utilities
  - Create validation.js in utils/
  - Implement validateBatchForm function
  - Add required field validation
  - Add date validation (expDate after mfgDate)
  - Return structured validation errors
  - _Requirements: 9.7, 9.8_

- [x] 19. Implement AddMedicine component
  - [x] 19.1 Create AddMedicine.js component
    - Create form with input fields for batchId, name, manufacturer, mfgDate, expDate, owner
    - Implement form state management
    - Add handleInputChange to clear errors on input
    - Implement handleSubmit with client-side validation
    - Call apiService.addMedicine on valid submission
    - Display success message on successful creation
    - Display error message on failure
    - Clear form after successful submission
    - _Requirements: 9.2, 9.3, 9.4, 9.5, 9.6, 9.7, 9.8_
  
  - [ ]* 19.2 Write property test for form submission behavior
    - **Property 13: Frontend Form Submission Behavior**
    - **Validates: Requirements 9.4, 9.5**
  
  - [ ]* 19.3 Write property test for frontend error display
    - **Property 14: Frontend Error Display**
    - **Validates: Requirements 9.6, 10.7**
  
  - [ ]* 19.4 Write property test for required field validation
    - **Property 15: Frontend Required Field Validation**
    - **Validates: Requirements 9.7**
  
  - [ ]* 19.5 Write property test for date validation
    - **Property 16: Frontend Date Validation**
    - **Validates: Requirements 9.8**
  
  - [ ]* 19.6 Write unit tests for AddMedicine component
    - Test component rendering
    - Test form input changes
    - Test validation error display
    - Test successful submission flow
    - Test error handling
    - _Requirements: 9.2, 9.3, 9.4, 9.5, 9.6, 9.7, 9.8_

- [x] 20. Implement SearchHistory component
  - [x] 20.1 Create SearchHistory.js component
    - Create search input field for batch ID
    - Implement search state management (batchId, history, loading, error)
    - Implement handleSearch to call apiService.getHistory
    - Display loading indicator during search
    - Pass history data to HistoryTimeline component
    - Display "not found" message for 404 responses
    - Display error message for other failures
    - _Requirements: 10.1, 10.2, 10.6, 10.7_
  
  - [ ]* 20.2 Write property test for history search behavior
    - **Property 17: Frontend History Search Behavior**
    - **Validates: Requirements 10.2, 10.3, 10.4, 10.5**
  
  - [ ]* 20.3 Write property test for not found handling
    - **Property 18: Frontend Not Found Handling**
    - **Validates: Requirements 10.6**
  
  - [ ]* 20.4 Write unit tests for SearchHistory component
    - Test component rendering
    - Test search input handling
    - Test successful history retrieval
    - Test not found scenario
    - Test error handling
    - _Requirements: 10.1, 10.2, 10.6, 10.7_

- [x] 21. Implement HistoryTimeline component
  - Create HistoryTimeline.js component accepting history prop
  - Render chronological list of transactions
  - Format timestamps to human-readable format
  - Display owner information for each transaction
  - Display transaction IDs
  - Handle empty history gracefully
  - _Requirements: 10.3, 10.4, 10.5_

- [x] 22. Implement main App component
  - Create App.js with main application layout
  - Import and render AddMedicine component
  - Import and render SearchHistory component
  - Add basic styling and layout structure
  - Add application title and navigation
  - _Requirements: 9.1, 10.1_

- [x] 23. Checkpoint - Ensure frontend tests pass
  - Ensure all tests pass, ask the user if questions arise.

- [ ] 24. Create integration test suite
  - [ ]* 24.1 Set up integration test environment
    - Create test network setup script
    - Configure test connection profile
    - Create test identities
    - _Requirements: 1.1, 1.2, 1.3, 1.4, 8.1, 8.2_
  
  - [ ]* 24.2 Write end-to-end batch creation test
    - Deploy chaincode to test network
    - Start API server against test network
    - Create batch via API endpoint
    - Verify batch exists on blockchain
    - Query batch via chaincode
    - _Requirements: 2.1, 6.1, 6.2, 6.3, 6.4_
  
  - [ ]* 24.3 Write end-to-end ownership transfer test
    - Create batch via API
    - Transfer ownership via chaincode
    - Query history via API
    - Verify history contains both owners
    - _Requirements: 3.1, 3.4, 3.5, 7.1, 7.2_
  
  - [ ]* 24.4 Write end-to-end history query test
    - Create batch via API
    - Query history via API endpoint
    - Verify response format and content
    - _Requirements: 4.1, 4.2, 4.3, 4.4, 7.1, 7.2, 7.3_
  
  - [ ]* 24.5 Write network failure handling test
    - Simulate network down scenario
    - Verify API returns 503 status
    - Verify error messages are descriptive
    - _Requirements: 5.5, 6.6, 7.5_

- [x] 25. Create deployment documentation and scripts
  - Create README.md with setup instructions for M3 MacBook
  - Document ARM64-specific Fabric installation steps
  - Create script to start Fabric test network
  - Create script to deploy chaincode
  - Create script to enroll admin and register users
  - Create script to start API server
  - Create script to start frontend development server
  - Document environment variables and configuration
  - _Requirements: 11.1, 11.2, 11.3, 11.4, 11.5_

- [x] 26. Final checkpoint - Verify complete system integration
  - Ensure all tests pass, ask the user if questions arise.

## Notes

- Tasks marked with `*` are optional and can be skipped for faster MVP delivery
- Each task explicitly references requirements for traceability
- Property-based tests validate universal correctness properties from the design document
- Unit tests complement property tests with specific examples and edge cases
- Integration tests verify interaction with actual Hyperledger Fabric network
- Checkpoints ensure incremental validation and provide opportunities for user feedback
- All code should follow modern Fabric v2.5+ patterns (Contract API, Gateway SDK)
- All components must be compatible with ARM64 architecture (M3 MacBook)
