# Project Evaluation: Customer Management System

This document evaluates the system performance and API efficiency as requested for the final submission.

## 1. Requirement Compliance Matrix

| Requirement | Status | Implementation Details |
| :--- | :--- | :--- |
| **Java 8** | ✅ Complete | Refactored for 1.8 compatibility (traditional switch, no modern syntax). |
| **Minimal DB Calls** | ✅ Complete | Bulk import uses pre-fetching (1 query for 1000 records) to avoid N+1 issues. |
| **1,000,000 Records** | ✅ Complete | Streaming Excel reader + Batch processing (1,000 rows/chunk) with memory clearing. |
| **Mobile Responsive** | ✅ Complete | Entire UI (Home, New, Import) optimized with toggleable drawers & full-screen modals. |
| **Family Setup** | ✅ Complete | Scalable debounced search avoids loading massive lists in memory. |

## 2. API Call Analysis (Per Section)

This analysis details the number of frontend-to-backend API calls triggered during standard workflows.

### A. Dashboard / Table View
*   **Initial Load**: **2 Calls**
    1. `GET /api/customers` (Page 0)
    2. `GET /api/master/all` (Unified Master Data: Countries + Cities)
*   **Searching**: **1 Call** per interaction (debounced).
*   **Pagination**: **1 Call** per page change.

### B. Add/Edit Customer Form
*   **Submission**: **1 Call** (`POST` for new, `PUT` for edit).
*   **Linking Family**: **0-N Calls**. Uses a debounced search (only calls API if 2+ characters typed).
*   **Master Data**: **0 Calls** (uses cached data from unified initial load).

### C. Bulk Import
*   **Upload**: **1 Call**.
    *   *Note*: The frontend sends the entire file in one multipart request. The backend streams the file content without loading it entirely into RAM, processing 1,000 rows per batch.
*   **Template Download**: **1 Call** (`GET /api/customers/import-template`).

## 3. High-Performance Bulk Scaling
To handle **1,000,000+ records**:
1.  **Streaming Reader**: Uses `StreamingReader` to read XML chunks directly from the disk stream.
2.  **Batch Pre-fetching**: Instead of checking for NIC existence 1,000,000 times, it fetches existing customers in blocks of 1,000 using `WHERE nic_number IN (...)`.
3.  **Master Data Pre-caching**: Countries and Cities are fetched into an in-memory Map **once** at the start of the import. This eliminates millions of potential DB lookups for address fields.
4.  **Entity Management**: `entityManager.flush()` and `clear()` are called after every batch to prevent the Persistence Context from growing and causing an `OutOfMemoryError`.

## 4. Database Indexing Strategy
To maintain O(1) and O(log N) lookup speeds on a 1,000,000 row table:
1.  **Unique Index (`idx_nic_number`)**: Placed on `nic_number`. This is critical for the "Upsert" logic during bulk import, allowing the DB to instantly find existing records.
2.  **Search Index (`idx_customer_name`)**: Placed on the `name` field. This ensures that the frontend "Search by Name" feature remains lightning-fast without requiring a full TABLE SCAN.
3.  **Foreign Key Indexes**: Automatically managed by MariaDB for `customer_id` on Address/Mobile tables to optimize joins.
