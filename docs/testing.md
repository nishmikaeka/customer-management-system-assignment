# Testing Guide: Customer Management System

This guide explains how to run and write tests for the application.

## 1. Running Backend Tests (JUnit 5)

The backend uses **JUnit 5** and **Mockito** for unit testing.

### To run tests via Maven:
1. Open a terminal in the `backend` folder.
2. Run the following command:
   ```bash
   mvn test
   ```

### Included Test Cases:
*   `CustomerServiceTest.java`:
    *   `testCreateCustomer_Success`: Verifies that a valid customer is saved correctly.
    *   `testCreateCustomer_DuplicateNic_ThrowsException`: Ensures the system prevents duplicate NIC registration.
    *   `testGetCustomer_NotFound_ThrowsException`: Validates error handling for missing records.

## 2. Testing Bulk Import (1,000,000 Records)

To test the performance logic without needing a 1GB Excel file:
1. Use the "Download Template" button on the **Bulk Import** page.
2. Fill it with a small sample (e.g., 5-10 rows).
3. Upload it via the dashboard.
4. Verify the "Exception & Change Log" shows correct updates or merges.

## 3. Manual UI Testing

### Mobile Responsiveness:
1. Open the application in Chrome/Edge.
2. Press `F12` and click the "Toggle Device Toolbar" (Mobile icon).
3. Verify that:
    *   The **Sidebar** collapses into a hamburger menu.
    *   **Modals** become full-screen.
    *   **Customer Cards** stack vertically.

### Searchable Family:
1. Open a customer edit form.
2. Type 2+ characters in the "Family Member Links" search bar.
3. Select a customer to link them.
4. Verify the link persists after saving.
