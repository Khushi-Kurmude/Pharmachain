# Requirements Document

## Introduction

The Medicine Supply Chain system is a blockchain-based solution built on Hyperledger Fabric that provides transparent tracking and verification of medicine batches throughout the supply chain. This production environment upgrade feature transforms the existing application from a development/demo environment to a professional-grade production system with enhanced functionality, compliance features, and enterprise-grade UI/UX improvements.

## Glossary

- **Production_Environment**: The upgraded system with enterprise-grade features, compliance capabilities, and professional UI/UX
- **Batch_ID**: Alphanumeric identifier for medicine batches (e.g., PH-BATCH-202B)
- **Medicine_Batch**: A unique collection of medicine units identified by a Batch_ID, containing metadata such as name, manufacturer, manufacturing date, and expiry date
- **Inventory_Stock**: The total quantity of medicine units available, with remaining stock tracking after distribution
- **Manufacturer_Catalogue**: A searchable collection of all medicine batches produced by a specific manufacturer
- **Archived_Record**: A Medicine_Batch that has been marked as DELETED but retained for audit and compliance purposes
- **FIFO_Alert**: A visual indicator highlighting batches closest to their expiry date for prioritized shipment
- **Recall_Status**: A flag indicating whether a batch was part of a product recall or quality issue
- **Audit_Trail**: The complete history of all transactions and ownership changes for a Medicine_Batch
- **Encrypted_Ledger_Access**: Professional term for secure blockchain interaction
- **Regulatory_Compliance_Monitor**: Professional term for compliance and audit capabilities

## Requirements

### Requirement 1: Alphanumeric Batch ID Support

**User Story:** As a system administrator, I want to support alphanumeric batch IDs, so that batch identifiers can follow industry-standard naming conventions.

#### Acceptance Criteria

1. WHEN a batch is created, THE System SHALL accept alphanumeric Batch_ID values containing letters, numbers, hyphens, and underscores
2. THE System SHALL validate Batch_ID format to ensure it contains at least one letter and one number
3. WHEN displaying batch information, THE System SHALL preserve the original alphanumeric format of the Batch_ID
4. THE System SHALL support batch IDs up to 50 characters in length

### Requirement 2: Intelligent Search UI with No Match State

**User Story:** As a supply chain user, I want clear feedback when searching for non-existent batches, so that I can quickly identify search issues and correct my input.

#### Acceptance Criteria

1. WHEN a search query for a Batch_ID returns no results, THE System SHALL display a professional "No Match Found" state
2. THE "No Match Found" state SHALL include a professional icon (search-magnifying-glass with X indicator)
3. THE System SHALL display helpful text suggesting the user verify the batch ID or try a different search term
4. WHEN a search is in progress, THE System SHALL display a loading indicator
5. WHEN a search completes with results, THE System SHALL hide the "No Match Found" state

### Requirement 3: Soft-Delete Archival

**User Story:** As a compliance officer, I want to archive batches instead of permanently deleting them, so that all records are preserved for audit and regulatory purposes.

#### Acceptance Criteria

1. WHEN a delete request is received, THE System SHALL mark the Medicine_Batch as DELETED instead of removing it from the ledger
2. THE System SHALL add a DELETED flag field to the Medicine_Batch record
3. THE System SHALL record the deletion timestamp and the user who performed the deletion
4. WHEN querying active batches, THE System SHALL exclude DELETED batches from results
5. WHEN querying archived records, THE System SHALL include only DELETED batches
6. THE System SHALL preserve all original batch data in archived records

### Requirement 4: Stock & Inventory Tracking

**User Story:** As a warehouse manager, I want to track total and remaining stock for each medicine batch, so that I can manage inventory levels and prevent over-distribution.

#### Acceptance Criteria

1. WHEN a batch is created, THE System SHALL initialize Total_Stock and Remaining_Stock fields
2. WHEN medicine units are distributed, THE System SHALL decrement Remaining_Stock by the distributed quantity
3. WHEN viewing batch details, THE System SHALL display Total_Stock, Remaining_Stock, and distribution history
4. THE System SHALL prevent distribution that would result in negative Remaining_Stock
5. WHEN a batch is archived, THE System SHALL preserve the current stock levels

### Requirement 5: Medicine Metadata Storage

**User Story:** As a quality assurance specialist, I want to store medicine metadata including ingredients and dosage information, so that complete product information is available for compliance and safety purposes.

#### Acceptance Criteria

1. WHEN a batch is created, THE System SHALL accept and store medicine ingredients as a text field
2. WHEN a batch is created, THE System SHALL accept and store dosage information as a text field
3. WHEN querying batch details, THE System SHALL include ingredients and dosage information
4. THE System SHALL allow ingredients and dosage fields to be empty or null for batches where this information is not available

### Requirement 6: Manufacturer Catalogue Search

**User Story:** As a procurement officer, I want to search for all batches from a specific manufacturer, so that I can evaluate supplier performance and manage supplier relationships.

#### Acceptance Criteria

1. WHEN a manufacturer name search query is received, THE System SHALL return all Medicine_Batch records where the manufacturer field matches the query
2. THE System SHALL support partial matches for manufacturer names (case-insensitive)
3. WHEN no batches are found for a manufacturer, THE System SHALL return an empty array without error
4. THE System SHALL include all batch metadata in the manufacturer search results

### Requirement 7: Archived Records View

**User Story:** As a compliance officer, I want to view archived batches with full medicine profiles, so that I can audit historical records and investigate past issues.

#### Acceptance Criteria

1. WHEN querying archived records, THE System SHALL return all Medicine_Batch records marked as DELETED
2. THE System SHALL include all original batch data in archived records
3. WHEN displaying archived records, THE System SHALL show the deletion timestamp and deleting user
4. WHEN displaying archived records, THE System SHALL show the removal rationale if provided
5. THE System SHALL allow filtering archived records by date range

### Requirement 8: FIFO Expiry Alerts

**User Story:** As a logistics coordinator, I want to see batches closest to expiry highlighted, so that I can prioritize shipment of soon-to-expire products.

#### Acceptance Criteria

1. WHEN displaying batch lists, THE System SHALL calculate days until expiry for each batch
2. WHEN a batch has 30 days or fewer until expiry, THE System SHALL flag it as HIGH_PRIORITY
3. WHEN a batch has 60 days or fewer until expiry, THE System SHALL flag it as MEDIUM_PRIORITY
4. WHEN displaying batch lists, THE System SHALL sort by expiry date with highest priority items first
5. THE System SHALL display visual indicators for priority batches (color-coded badges or icons)

### Requirement 9: Recall Status Flag

**User Story:** As a quality assurance specialist, I want to identify batches that were part of recalls, so that I can take appropriate action and maintain patient safety.

#### Acceptance Criteria

1. WHEN a batch is flagged for recall, THE System SHALL set a Recall_Status field to FLAGGED
2. WHEN a batch is cleared from recall, THE System SHALL set Recall_Status to CLEAR
3. WHEN displaying batch information, THE System SHALL show the Recall_Status with a visual indicator
4. WHEN searching batches, THE System SHALL allow filtering by Recall_Status
5. THE System SHALL record the recall initiation timestamp and the user who initiated the recall

### Requirement 10: Audit Trail Export to PDF

**User Story:** As a regulatory compliance officer, I want to export audit trails as PDF documents, so that I can provide regulatory documentation and maintain offline records.

#### Acceptance Criteria

1. WHEN an export request is received, THE System SHALL generate a PDF document containing the complete Audit_Trail
2. THE PDF SHALL include the batch identifier, medicine name, manufacturer, and all ownership transfers
3. THE PDF SHALL include timestamps in human-readable format
4. THE PDF SHALL include a footer with generation timestamp and system identifier
5. WHEN the PDF is generated, THE System SHALL return it as a downloadable file
6. THE System SHALL support export for both active and archived batches

### Requirement 11: Professional UI Terminology

**User Story:** As a product manager, I want to replace demo/simulated terminology with professional industry terms, so that the system appears production-ready to stakeholders and regulators.

#### Acceptance Criteria

1. WHEN displaying system status, THE System SHALL use "Encrypted_Ledger_Access" instead of "Simulated Access"
2. WHEN displaying compliance information, THE System SHALL use "Regulatory_Compliance_Monitor" instead of "Demo Compliance"
3. WHEN displaying environment information, THE System SHALL use "Production_Environment" instead of "Demo Environment"
4. WHEN displaying network status, THE System SHALL use "Production Network" instead of "Simulated Network"
5. THE System SHALL maintain consistent terminology across all UI components

### Requirement 12: MacBook M3 Display Optimization

**User Story:** As a developer using an M3 MacBook, I want the UI optimized for this display, so that I can work efficiently with full screen real estate.

#### Acceptance Criteria

1. WHEN the application loads on an M3 MacBook, THE System SHALL detect the screen resolution
2. THE System SHALL adjust layout to utilize the full screen width (15.3 inches, 3024x1964 resolution)
3. WHEN displaying batch tables, THE System SHALL show at least 10 rows without scrolling
4. THE System SHALL maintain responsive design for other screen sizes
5. WHEN displaying charts and graphs, THE System SHALL optimize for high-DPI displays

### Requirement 13: Multi-Tab Interface

**User Story:** As a supply chain user, I want a tabbed interface to navigate between different system functions, so that I can efficiently access the features I need.

#### Acceptance Criteria

1. THE System SHALL provide a tab navigation component with at least three tabs: Stock & Inventory, Manufacturer Catalogue, and Archived Records
2. WHEN a tab is selected, THE System SHALL display the corresponding content and hide other tabs
3. THE System SHALL maintain tab state when navigating between pages
4. WHEN a tab is selected, THE System SHALL update the browser URL to reflect the active tab
5. THE System SHALL provide visual indicators for the active tab

### Requirement 14: Inventory Tab Functionality

**User Story:** As a warehouse manager, I want to view inventory information in a dedicated tab, so that I can monitor stock levels and batch status.

#### Acceptance Criteria

1. WHEN the Stock & Inventory tab is selected, THE System SHALL display all active batches with stock information
2. THE System SHALL show Total_Stock and Remaining_Stock for each batch
3. WHEN displaying batches, THE System SHALL highlight priority batches (FIFO alerts)
4. THE System SHALL provide sorting options for expiry date, batch ID, and medicine name
5. WHEN a batch is selected, THE System SHALL display detailed batch information in a modal

### Requirement 15: Manufacturer Catalogue Tab Functionality

**User Story:** As a procurement officer, I want to search manufacturer catalogues in a dedicated tab, so that I can evaluate supplier performance.

#### Acceptance Criteria

1. WHEN the Manufacturer Catalogue tab is selected, THE System SHALL display a search bar for manufacturer names
2. WHEN a manufacturer search is performed, THE System SHALL display all batches from that manufacturer
3. THE System SHALL show batch details including expiry dates and stock levels
4. WHEN no batches are found, THE System SHALL display a professional "No Match Found" state
5. THE System SHALL allow exporting search results to CSV

### Requirement 16: Archived Records Tab Functionality

**User Story:** As a compliance officer, I want to view archived records in a dedicated tab, so that I can audit historical data and investigate past issues.

#### Acceptance Criteria

1. WHEN the Archived Records tab is selected, THE System SHALL display all DELETED batches
2. THE System SHALL show the deletion timestamp and deleting user for each archived batch
3. WHEN displaying archived batches, THE System SHALL show the removal rationale if provided
4. THE System SHALL allow filtering archived records by date range
5. WHEN an archived batch is selected, THE System SHALL display full batch details in a modal

### Requirement 17: FIFO Alert Display

**User Story:** As a logistics coordinator, I want to see expiry-based priority indicators, so that I can prioritize shipment of soon-to-expire products.

#### Acceptance Criteria

1. WHEN displaying batch lists, THE System SHALL calculate days until expiry for each batch
2. WHEN a batch has 30 days or fewer until expiry, THE System SHALL display a red priority badge
3. WHEN a batch has 60 days or fewer until expiry, THE System SHALL display a yellow priority badge
4. WHEN a batch has more than 60 days until expiry, THE System SHALL display no priority badge
5. THE System SHALL sort batch lists with highest priority items first

### Requirement 18: Recall Status Display

**User Story:** As a quality assurance specialist, I want to see recall status indicators, so that I can quickly identify batches requiring special attention.

#### Acceptance Criteria

1. WHEN a batch has Recall_Status set to FLAGGED, THE System SHALL display a red recall indicator
2. WHEN a batch has Recall_Status set to CLEAR, THE System SHALL display no recall indicator
3. WHEN displaying batch details, THE System SHALL show the recall status with full details
4. WHEN searching batches, THE System SHALL allow filtering by recall status
5. THE System SHALL record recall status change timestamps

### Requirement 19: Audit Trail Export Functionality

**User Story:** As a compliance officer, I want to export audit trails, so that I can provide regulatory documentation.

#### Acceptance Criteria

1. WHEN an export button is clicked, THE System SHALL generate a PDF document
2. THE PDF SHALL include the complete Audit_Trail with all transactions
3. THE System SHALL provide an export button on all history views
4. WHEN the PDF is generated, THE System SHALL trigger a file download
5. THE System SHALL handle export errors gracefully with user-friendly messages

### Requirement 20: Production Environment Indicators

**User Story:** As a system administrator, I want to clearly identify the production environment, so that I can avoid confusion with development or test environments.

#### Acceptance Criteria

1. WHEN the application loads, THE System SHALL display "Production_Environment" in the header
2. WHEN displaying network status, THE System SHALL show "Production Network" instead of "Simulated Network"
3. WHEN displaying access information, THE System SHALL show "Encrypted_Ledger_Access" instead of "Simulated Access"
4. WHEN displaying compliance information, THE System SHALL show "Regulatory_Compliance_Monitor" instead of "Demo Compliance"
5. THE System SHALL maintain consistent professional terminology throughout the UI
