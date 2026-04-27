<div align="center">

# Customer Management System

_A full-stack customer lifecycle management application built with Spring Boot, React, and MariaDB — designed for high-volume data handling and production-grade reliability._

![Java](https://img.shields.io/badge/Java_8-007396?style=flat-square&logo=java&logoColor=white)
![Spring Boot](https://img.shields.io/badge/Spring_Boot-6DB33F?style=flat-square&logo=springboot&logoColor=white)
![React](https://img.shields.io/badge/React_18-61DAFB?style=flat-square&logo=react&logoColor=black)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=flat-square&logo=typescript&logoColor=white)
![MariaDB](https://img.shields.io/badge/MariaDB-003545?style=flat-square&logo=mariadb&logoColor=white)
![Maven](https://img.shields.io/badge/Maven-C71A36?style=flat-square&logo=apachemaven&logoColor=white)
![JUnit5](https://img.shields.io/badge/JUnit_5-25A162?style=flat-square&logo=junit5&logoColor=white)

_Personal project · For educational & demonstration purposes_

</div>

---

## 📱 Screenshots

<div align="center">
<table>
<tr>
<td align="center"><img src="frontend/public/1.png" alt="Customer List" width="180"/><br/><sub><b>1 · Customer List</b></sub></td>
<td align="center"><img src="frontend/public/2.png" alt="Customer Detail" width="180"/><br/><sub><b>2 · Add New Customer</b></sub></td>
<td align="center"><img src="frontend/public/3.png" alt="Bulk Import" width="180"/><br/><sub><b>3 · Bulk Import</b></sub></td>
</tr>
</table>
</div>

---

## Table of Contents

- [Motivation](#motivation)
- [What It Does](#what-it-does)
- [Tech Stack](#tech-stack)
- [Project Structure](#project-structure)
- [Database Design (DDL & DML)](#database-design-ddl--dml)
- [API Reference & Call Counts](#api-reference--call-counts)
- [Engineering Decisions](#engineering-decisions)
- [How API Calls Are Minimized](#how-api-calls-are-minimized)
- [DB Indexing Strategy](#db-indexing-strategy)
- [Getting Started](#getting-started)
- [Running the System](#running-the-system)
- [Testing](#testing)
- [Bulk Import — Design for 1M Records](#bulk-import--design-for-1m-records)
- [Roadmap](#roadmap)

---

## Motivation

Managing customers in a business context involves complex relationships — multiple phone numbers, multiple addresses, family members who are also customers, and the need to onboard thousands of records at once from Excel files. This project was built to demonstrate a production-quality solution to these challenges using a modern Java/React stack.

---

## What It Does

| Feature             | Detail                                                                        |
| ------------------- | ----------------------------------------------------------------------------- |
| **Create Customer** | Full form with validation — name, DOB, NIC, phones, addresses, family members |
| **Update Customer** | Edit any field; NIC uniqueness enforced on update                             |
| **View Customer**   | Detailed modal with addresses, phones, and linked family members              |
| **Table View**      | Paginated list with search, 10 records/page, lazy-loaded                      |
| **Bulk Import**     | Upload Excel (.xlsx) with up to 1,000,000 records via streaming               |
| **Master Data**     | Countries and cities pre-seeded; served via a single cached API call          |
| **Delete Customer** | Soft-confirmed deletion with cascade on all related records                   |

---

## Tech Stack

| Layer             | Technology                             | Version |
| ----------------- | -------------------------------------- | ------- |
| **Language**      | Java                                   | 8       |
| **Framework**     | Spring Boot                            | 2.7.x   |
| **ORM**           | Spring Data JPA / Hibernate            | —       |
| **Database**      | MariaDB                                | 10.x    |
| **Validation**    | javax.validation (Hibernate Validator) | —       |
| **Excel Parsing** | Apache POI (SXSSF Streaming)           | 5.2.5   |
| **Build**         | Maven                                  | 3.x     |
| **Unit Tests**    | JUnit 5 + Mockito                      | —       |
| **Frontend**      | React 18 + TypeScript                  | —       |
| **HTTP Client**   | Axios                                  | 1.x     |
| **Styling**       | Tailwind CSS v4                        | —       |
| **Routing**       | React Router v6                        | —       |
| **Icons & UI**    | lucide-react                           | —       |

### Specific Libraries & Dependencies Used

**Frontend Dependencies**

- `react-datepicker`: For the advanced Date of Birth calendar selection.
- `react-hot-toast`: For elegant, non-blocking notification alerts (success/error popups).
- `lucide-react`: For lightweight, consistent SVG icons.
- `axios`: For configuring API calls with timeouts and generic application interceptors.

**Backend Dependencies**

- `Apache POI (SXSSF)`: Specifically for streaming massive Excel files without triggering OutOfMemory errors.
- `Hibernate Validator`: For enforcing `@NotNull` and `@NotBlank` checks in our DTO layers.
- `Lombok`: To drastically reduce Java boilerplate code (Getters, Setters, Constructors).
- `Spring Boot Starter Web & JPA`: Core dependencies for the REST architecture and Database mapping.

> All third-party libraries used are free, open-source, and actively maintained.

---

## Project Structure

```
customer-system/
├── backend/
│   ├── src/
│   │   ├── main/java/com/customer/
│   │   │   ├── CustomerSystemApplication.java   # Spring Boot entry point
│   │   │   ├── config/                          # CORS, web configs
│   │   │   ├── controller/
│   │   │   │   ├── CustomerController.java      # REST endpoints
│   │   │   │   └── MasterDataController.java    # Countries / cities
│   │   │   ├── dto/                             # Request / Response DTOs
│   │   │   │   ├── CustomerDTO.java
│   │   │   │   └── BulkResultDTO.java
│   │   │   ├── exception/                       # Custom exceptions + handler
│   │   │   │   ├── DuplicateNicException.java
│   │   │   │   └── GlobalExceptionHandler.java
│   │   │   ├── model/                           # JPA entities
│   │   │   │   ├── Customer.java
│   │   │   │   ├── Address.java
│   │   │   │   ├── MobileNumber.java
│   │   │   │   ├── City.java
│   │   │   │   └── Country.java
│   │   │   ├── repository/                      # Spring Data repositories
│   │   │   │   ├── CustomerRepository.java
│   │   │   │   ├── CityRepository.java
│   │   │   │   └── CountryRepository.java
│   │   │   └── service/
│   │   │       └── CustomerService.java         # All business logic
│   │   └── resources/
│   │       └── application.properties
│   └── pom.xml
├── database/
│   ├── ddl.sql          # Complete table structure definitions
│   ├── dml.sql          # Seed data (Countries and Cities)
│   ├── setup.sql        # Combined DDL + DML script
│   └── customers_20k.excel # Sample test data for bulk import
├── frontend/
│   ├── public/
│   │   ├── 1.png        # Screenshot — Customer List
│   │   ├── 2.png        # Screenshot — Customer Detail
│   │   └── 3.png        # Screenshot — Bulk Import
│   └── src/
│       ├── pages/
│       │   ├── CustomerList.tsx     # Main paginated table view
│       │   ├── NewCustomer.tsx      # Create customer page
│       │   └── BulkImport.tsx       # Excel upload page
│       ├── components/
│       │   ├── customer/
│       │   │   ├── CustomerForm.tsx  # Create/edit form
│       │   │   └── CustomerDetail.tsx
│       │   └── common/
│       │       ├── TagInput.tsx      # Reusable multi-value input
│       │       └── ConfirmModal.tsx
│       ├── services/
│       │   └── api.tsx              # All Axios calls (single source of truth)
│       └── types/
│           └── customer.ts          # TypeScript interfaces
└── README.md
```

---

## Database Design (DDL & DML)

### DDL — Table Structure

The database is normalized to 3NF. Run `database/setup.sql` to initialize everything.

```sql
-- Master data
CREATE TABLE country ( id BIGINT AUTO_INCREMENT PRIMARY KEY, name VARCHAR(100) NOT NULL UNIQUE );
CREATE TABLE city    ( id BIGINT AUTO_INCREMENT PRIMARY KEY, name VARCHAR(100) NOT NULL, country_id BIGINT, FOREIGN KEY (country_id) REFERENCES country(id) ON DELETE CASCADE );

-- Core entity
CREATE TABLE customer (
  id            BIGINT AUTO_INCREMENT PRIMARY KEY,
  name          VARCHAR(255) NOT NULL,
  date_of_birth DATE         NOT NULL,
  nic_number    VARCHAR(20)  NOT NULL UNIQUE,
  INDEX idx_customer_name (name)      -- fast search by name
);

-- One-to-many
CREATE TABLE mobile_number (
  id          BIGINT AUTO_INCREMENT PRIMARY KEY,
  number      VARCHAR(15) NOT NULL,
  customer_id BIGINT,
  FOREIGN KEY (customer_id) REFERENCES customer(id) ON DELETE CASCADE
);

CREATE TABLE address (
  id            BIGINT AUTO_INCREMENT PRIMARY KEY,
  address_line1 VARCHAR(255) NOT NULL,
  address_line2 VARCHAR(255),
  city_id       BIGINT,
  country_id    BIGINT,
  customer_id   BIGINT,
  FOREIGN KEY (city_id)     REFERENCES city(id),
  FOREIGN KEY (country_id)  REFERENCES country(id),
  FOREIGN KEY (customer_id) REFERENCES customer(id) ON DELETE CASCADE
);

-- Self-referential many-to-many (customer family members)
CREATE TABLE customer_family (
  customer_id       BIGINT NOT NULL,
  family_member_id  BIGINT NOT NULL,
  PRIMARY KEY (customer_id, family_member_id),
  FOREIGN KEY (customer_id)      REFERENCES customer(id) ON DELETE CASCADE,
  FOREIGN KEY (family_member_id) REFERENCES customer(id) ON DELETE CASCADE
);
```

### DML — Seed / Master Data

```sql
INSERT INTO country (name) VALUES ('Sri Lanka'),('India'),('United Kingdom'),('USA'),('Australia')
ON DUPLICATE KEY UPDATE name=VALUES(name);

INSERT INTO city (name, country_id) VALUES
  ('Colombo',1),('Kandy',1),('Galle',1),('Jaffna',1),('Negombo',1),
  ('London',3),('Manchester',3),('Birmingham',3)
ON DUPLICATE KEY UPDATE name=VALUES(name);
```

> `ON DUPLICATE KEY UPDATE` makes the seed idempotent — safe to re-run without duplicating data.

### Entity Relationship Diagram

```mermaid
erDiagram
    COUNTRY ||--o{ CITY : "has"
    COUNTRY ||--o{ ADDRESS : "belongs_to"
    CITY ||--o{ ADDRESS : "located_in"
    CUSTOMER ||--o{ ADDRESS : "has"
    CUSTOMER ||--o{ MOBILE_NUMBER : "has"
    CUSTOMER ||--o{ CUSTOMER_FAMILY : "is_related_to"
    
    COUNTRY {
        bigint id PK
        varchar name
    }
    CITY {
        bigint id PK
        varchar name
        bigint country_id FK
    }
    CUSTOMER {
        bigint id PK
        varchar name
        date date_of_birth
        varchar nic_number
    }
    MOBILE_NUMBER {
        bigint id PK
        varchar number
        bigint customer_id FK
    }
    ADDRESS {
        bigint id PK
        varchar address_line1
        varchar address_line2
        bigint city_id FK
        bigint country_id FK
        bigint customer_id FK
    }
    CUSTOMER_FAMILY {
        bigint customer_id PK,FK
        bigint family_member_id PK,FK
    }
```

---

## API Reference & Call Counts

### CustomerController — `/api/customers`

| Method   | Endpoint                        | Description                         | DB Calls                                                        |
| -------- | ------------------------------- | ----------------------------------- | --------------------------------------------------------------- |
| `GET`    | `/api/customers?page=0&size=10` | Paginated list (summary projection) | **1** — `SELECT` with `LIMIT/OFFSET`                            |
| `GET`    | `/api/customers?search=<q>`     | Search by name or NIC               | **1** — `LIKE` on indexed columns                               |
| `GET`    | `/api/customers/{id}`           | Full detail with relations          | **1** — Custom JPQL with `JOIN FETCH`                           |
| `POST`   | `/api/customers`                | Create customer + relations         | **2–4** — NIC check → INSERT customer → INSERT phones/addresses |
| `PUT`    | `/api/customers/{id}`           | Update customer + relations         | **3–5** — Find → DELETE old relations → INSERT new ones         |
| `DELETE` | `/api/customers/{id}`           | Delete customer (cascade)           | **1** — DELETE (cascades in DB)                                 |
| `POST`   | `/api/customers/bulk-import`    | Stream Excel → insert in batches    | **N/1000** — 1 batch INSERT per 1000 rows                       |
| `GET`    | `/api/customers/bulk-template`  | Download Excel template             | **0** — in-memory generation                                    |

### MasterDataController — `/api/master`

| Method | Endpoint                         | Description                | DB Calls                  |
| ------ | -------------------------------- | -------------------------- | ------------------------- |
| `GET`  | `/api/master/all`                | All countries + all cities | **1** — single JOIN query |
| `GET`  | `/api/master/countries`          | Country list only          | **1**                     |
| `GET`  | `/api/master/cities/{countryId}` | Cities filtered by country | **1**                     |

**Total API calls per page:**

| Page                       | User Action                      | API Calls                                         |
| -------------------------- | -------------------------------- | ------------------------------------------------- |
| **Customer List** load     | Initial render                   | 1 (`GET /customers`)                              |
| **Customer List** search   | Each debounced keystroke (500ms) | 1 (`GET /customers?search=`)                      |
| **Customer List** paginate | Each page change                 | 1 (`GET /customers?page=N`)                       |
| **Open Detail modal**      | Click eye icon                   | 1 (`GET /customers/{id}`)                         |
| **Open Edit modal**        | Click pencil icon                | 1 (`GET /customers/{id}`) + 1 (`GET /master/all`) |
| **Create Customer**        | Submit form                      | 1 (`POST /customers`)                             |
| **Update Customer**        | Submit form                      | 1 (`PUT /customers/{id}`)                         |
| **Delete Customer**        | Confirm delete                   | 1 (`DELETE /customers/{id}`)                      |
| **Bulk Import page** load  | None                             | 0 (static page)                                   |
| **Bulk Import** upload     | Click import                     | 1 (`POST /bulk-import`)                           |

---

## Engineering Decisions

| Decision                                               | Rationale                                                                                                                                                                        |
| ------------------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **DTO projection for list view**                       | `CustomerDTO.Summary` omits addresses, family members, and phones which are not needed in the table — avoids fetching and serializing large graph for every row                  |
| **`JOIN FETCH` for detail view**                       | `findByIdWithAllDetails` uses a single custom JPQL query to eagerly load all associations in one DB round-trip instead of N+1 lazy loads                                         |
| **`Set` not `List` for collections**                   | Using `Set<MobileNumber>` and `Set<Address>` avoids Hibernate's `MultipleBagFetchException` when joining multiple collections simultaneously                                     |
| **Self-referential `@ManyToMany`**                     | `customer_family` junction table with composite PK; relationship is bidirectional and managed carefully to avoid infinite recursion in JSON serialization                        |
| **Streaming Excel (SXSSF)**                            | Apache POI's `SXSSFWorkbook` reads the Excel file row-by-row using SAX, keeping memory usage constant at ~10MB regardless of file size (critical for 1M-row files)               |
| **Batch inserts of 1000 rows**                         | Entity Manager `flush()` + `clear()` every 1000 rows avoids first-level cache overflow and keeps JDBC batch insert highly performant                                             |
| **`ON DUPLICATE KEY UPDATE` for NIC**                  | On bulk import, if a NIC already exists the row is updated rather than rejected — this supports re-uploads of amended data                                                       |
| **MariaDB over MySQL**                                 | Feature-compatible but with better performance characteristics for `REPLACE INTO` and JSON columns in future                                                                     |
| **`python-dotenv` pattern → `application.properties`** | Secrets (`DB_PASSWORD`, etc.) stay out of source control via environment variables injected at runtime                                                                           |
| **React Server-side pagination**                       | The frontend never loads all records — `page` and `size` params are always sent to the backend, enabling the system to handle millions of records without frontend memory issues |
| **Single master data fetch**                           | Countries + cities are fetched once when a form opens (`/master/all`) and stored in component state; no repeat calls during the same session                                     |
| **Debounced search**                                   | 500ms debounce on the search input prevents one API call per keystroke; only fires after the user pauses typing                                                                  |

---

## How API Calls Are Minimized

```
User types "John"
  ↓ (keystroke 1) — timer starts: 500ms debounce
  ↓ (keystroke 2) — timer resets
  ↓ (keystroke 3) — timer resets
  ↓ user stops typing
  ↓ 500ms passes
  → ONE API call: GET /api/customers?search=John
```

**Techniques used:**

1. **Client-side debouncing** (`useEffect` + `setTimeout` 500ms) — reduces search API calls by ~80% during active typing
2. **Pagination** (`page=0&size=10`) — never loads the full dataset; each page change is a single call
3. **Summary vs. Detail DTOs** — the list endpoint returns lightweight summaries; full detail is only fetched on explicit user action (click View/Edit)
4. **Once-per-session master data** — countries/cities loaded once on form open, cached in component state
5. **No polling** — the list is only refreshed on explicit user action (create, update, delete, or manual refresh button)
6. **Axios interceptor** — global error handling in one place avoids duplicate error-handling code across components

---

## DB Indexing Strategy

| Index                     | Column                            | Table                      | Purpose                                                               |
| ------------------------- | --------------------------------- | -------------------------- | --------------------------------------------------------------------- |
| `PRIMARY KEY`             | `id`                              | all tables                 | Clustered index for PK lookups                                        |
| `UNIQUE`                  | `nic_number`                      | `customer`                 | Enforces NIC uniqueness; also used for existence checks before insert |
| `idx_customer_name`       | `name`                            | `customer`                 | Speeds up `LIKE 'search%'` queries for name search                    |
| `FOREIGN KEY` idx (auto)  | `customer_id`                     | `mobile_number`, `address` | MariaDB auto-creates index on FK columns for JOIN performance         |
| `FOREIGN KEY` idx (auto)  | `country_id`, `city_id`           | `address`, `city`          | Same                                                                  |
| `PRIMARY KEY (composite)` | `(customer_id, family_member_id)` | `customer_family`          | Prevents duplicate family relationships; used as join index           |

**Why these indexes?**

- **NIC index**: The duplicate-check `SELECT COUNT(*) WHERE nic_number = ?` runs before every insert. Without a unique index this is a full table scan — catastrophic at 1M rows.
- **Name index**: Search by name uses a prefix LIKE (`name LIKE 'jo%'`) which can use a B-tree index if the wildcard is at the end.
- **FK indexes**: All JOIN queries (e.g., `customer JOIN address ON address.customer_id = customer.id`) benefit from the automatic indexes MariaDB creates on FK columns.

---

## Getting Started

### Prerequisites

| Tool    | Version | Notes                                                   |
| ------- | ------- | ------------------------------------------------------- |
| Java    | 8+      | `java -version` to verify                               |
| Maven   | 3.6+    | `mvn -v` to verify                                      |
| MariaDB | 10.x    | Running on port **3308** (see `application.properties`) |
| Node.js | 18+     | `node -v` to verify                                     |
| npm     | 9+      | `npm -v` to verify                                      |

### 1. Clone the Repository

```bash
git clone https://github.com/your-username/customer-system.git
cd customer-system
```

### 2. Set Up the Database

Start your MariaDB instance and run the provided SQL scripts:

```sql
-- Using MySQL CLI or any client (DBeaver, TablePlus, etc.)
mysql -u root -p -P 3308 < database/ddl.sql
mysql -u root -p -P 3308 < database/dml.sql
```

Or physically open them in your database client and run them sequentially. This will:

- Create the `customer_db` database (via `ddl.sql`)
- Create all core mapping tables, columns, indexes, and constraints without needing the application to be running first (via `ddl.sql`)
- Insert all test geographical master data required (via `dml.sql`)

---

## Running the System

### Backend (Spring Boot)

```bash
cd backend

# Build the project
mvn clean install -DskipTests

# Run the application
mvn spring-boot:run
```

The backend starts on **http://localhost:8080**.

> **Database configuration** is in `backend/src/main/resources/application.properties`:
>
> ```properties
> spring.datasource.url=jdbc:mariadb://localhost:3308/customer_db
> spring.datasource.username=root
> spring.datasource.password=your_password
> spring.jpa.hibernate.ddl-auto=validate
> ```
>
> Change `spring.datasource.password` to match your MariaDB password.

### Frontend (React)

```bash
cd frontend

# Install dependencies
npm install

# Start development server
npm run dev
```

The frontend starts on **http://localhost:5173** and proxies API calls to the backend.

### Environment Variable (optional)

Create `frontend/.env` to point to a different backend URL:

```env
VITE_API_URL=http://localhost:8080/api
```

---

## Testing

### Unit Tests (JUnit 5 + Mockito)

The backend includes unit tests for the service layer:

```bash
cd backend

# Run all tests
mvn test

# Run tests with verbose output
mvn test -Dsurefire.useFile=false

# Run a specific test class
mvn test -Dtest=CustomerServiceTest
```

#### Test Coverage

| Test                                              | Class                            | Description                                                           |
| ------------------------------------------------- | -------------------------------- | --------------------------------------------------------------------- |
| `testCreateCustomer_Success`                      | `CustomerServiceTest`            | Verifies a valid customer is saved and the correct DTO is returned    |
| `testCreateCustomer_DuplicateNic_ThrowsException` | `CustomerServiceTest`            | Verifies `DuplicateNicException` is thrown when NIC already exists    |
| `testGetCustomer_NotFound_ThrowsException`        | `CustomerServiceTest`            | Verifies `RuntimeException` is thrown when customer ID does not exist |
| `contextLoads`                                    | `CustomerSystemApplicationTests` | Verifies the Spring context loads without errors                      |

#### Adding More Tests

To add tests, create a new file in `backend/src/test/java/com/customer/`:

```java
@ExtendWith(MockitoExtension.class)
public class CustomerServiceTest {

    @Mock
    private CustomerRepository customerRepository;

    @InjectMocks
    private CustomerService customerService;

    @Test
    public void testUpdateCustomer_Success() {
        // Arrange
        Customer existing = new Customer();
        existing.setId(1L);
        when(customerRepository.findByIdWithAllDetails(1L)).thenReturn(Optional.of(existing));
        when(customerRepository.save(any())).thenReturn(existing);

        // Act
        CustomerDTO.Detail result = customerService.updateCustomer(1L, sampleRequest);

        // Assert
        assertNotNull(result);
        verify(customerRepository, times(1)).save(any());
    }
}
```

### Manual API Testing

You can test the REST API directly using **curl** or **Postman**:

```bash
# Get all customers (paginated)
curl http://localhost:8080/api/customers?page=0&size=10

# Search customers
curl "http://localhost:8080/api/customers?search=John"

# Get single customer
curl http://localhost:8080/api/customers/1

# Create customer
curl -X POST http://localhost:8080/api/customers \
  -H "Content-Type: application/json" \
  -d '{
    "name": "John Doe",
    "dateOfBirth": "1990-01-15",
    "nicNumber": "901015123V",
    "mobileNumbers": ["+94771234567"],
    "addresses": [{
      "addressLine1": "123 Main St",
      "city": { "id": 1 },
      "country": { "id": 1 }
    }]
  }'

# Update customer
curl -X PUT http://localhost:8080/api/customers/1 \
  -H "Content-Type: application/json" \
  -d '{ "name": "John Updated", "dateOfBirth": "1990-01-15", "nicNumber": "901015123V" }'

# Delete customer
curl -X DELETE http://localhost:8080/api/customers/1

# Download bulk import template
curl -OJ http://localhost:8080/api/customers/bulk-template

# Bulk import (replace path with your Excel file)
curl -X POST http://localhost:8080/api/customers/bulk-import \
  -F "file=@/path/to/customers.xlsx"

# Get all master data (countries + cities)
curl http://localhost:8080/api/master/all
```

### Frontend Manual Testing Checklist

| Action                         | Expected Result                                     |
| ------------------------------ | --------------------------------------------------- |
| Load Customer List page        | Table shows 10 customers; total count badge visible |
| Type in search box             | List updates after 500ms pause                      |
| Click page numbers             | List changes page without full page reload          |
| Click **+ New Customer**       | Create form opens in modal                          |
| Submit form with empty Name    | Validation error shown inline                       |
| Submit form with duplicate NIC | Error toast: "NIC number already exists"            |
| Click eye icon on a row        | Detail modal shows full customer info               |
| Click pencil icon on a row     | Edit form pre-populated with customer data          |
| Click trash icon → confirm     | Customer deleted; list refreshes                    |
| Navigate to Bulk Import        | Upload zone visible; Download Template button works |
| Upload valid Excel file        | Progress shown; success summary with counts         |

### 🧪 Test Data for Bulk Import

For convenience, a test dataset is provided in the repository. You can find the file named `customers_20k.excel` located in the `database` folder. You can use this file on the **Bulk Import** page or via the API to test the system's bulk upload and processing performance immediately without needing to generate your own data.

---

## Bulk Import — Design for 1M Records

### The Problem

A naive approach (reading all rows into a `List<Customer>` before saving) would:

- Load the entire Excel into heap memory → OutOfMemoryError at ~100k rows
- Execute one INSERT per row → catastrophically slow at 1M rows
- Time out the HTTP connection (default 30s) before completing

### The Solution

```
Excel file (multipart upload)
      ↓
SXSSFWorkbook (SAX streaming parser)
  — reads row by row, never loads full file into memory
      ↓
Batch buffer (List<Customer>, max 1000 rows)
      ↓  when buffer hits 1000:
EntityManager.persist() × 1000
EntityManager.flush()    → executes batched INSERT statements
EntityManager.clear()    → clears 1st-level cache (prevents memory growth)
      ↓
Repeat until end of file
      ↓
Return BulkResultDTO { success, failed, total }
```

### Configuration

```properties
# application.properties
spring.servlet.multipart.max-file-size=500MB
spring.servlet.multipart.max-request-size=500MB
spring.jpa.properties.hibernate.jdbc.batch_size=1000
spring.jpa.properties.hibernate.order_inserts=true
```

**Frontend timeout** for bulk import is set to 10 minutes in `api.tsx`:

```typescript
bulkImport: (file: File) =>
  api.post("/customers/bulk-import", formData, {
    timeout: 600000, // 10 minutes
  });
```

### Estimated Performance

| Records   | Estimated Time | Memory Usage |
| --------- | -------------- | ------------ |
| 10,000    | ~5–10 seconds  | ~15 MB heap  |
| 100,000   | ~45–90 seconds | ~15 MB heap  |
| 1,000,000 | ~8–15 minutes  | ~15 MB heap  |

> Memory stays constant regardless of file size due to streaming. Time scales linearly with record count.

---

## Roadmap

- [ ] Spring Security — role-based access (admin vs. read-only)
- [ ] Redis caching for master data (countries/cities)
- [ ] Export customers to Excel
- [ ] Audit log — track who created/updated which customer
- [ ] Docker Compose for one-command local setup
- [ ] Bulk import progress via WebSocket (live progress bar)
- [ ] Field-level validation error reporting in bulk import (per-row errors)

---

## Disclaimer

> This project is for educational and demonstration purposes. It is intended to showcase software engineering patterns with Spring Boot, React, and MariaDB. Do not use with real personal data without appropriate security hardening (authentication, HTTPS, input sanitization, etc.).
