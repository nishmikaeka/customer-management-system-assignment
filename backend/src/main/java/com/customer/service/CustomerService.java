package com.customer.service;

import com.customer.dto.AddressDTO;
import com.customer.dto.BulkResultDTO;
import com.customer.dto.CustomerDTO;
import com.customer.exception.DuplicateNicException;
import com.customer.exception.ResourceNotFoundException;
import com.customer.model.*;
import com.customer.repository.CityRepository;
import com.customer.repository.CountryRepository;
import com.customer.repository.CustomerRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.apache.poi.ss.usermodel.*;
import org.apache.poi.xssf.usermodel.XSSFWorkbook;
import com.github.pjfanning.xlsx.StreamingReader;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;
import javax.persistence.EntityManager;

import java.io.IOException;
import java.time.LocalDate;
import java.time.format.DateTimeFormatter;
import java.time.format.DateTimeParseException;
import java.util.ArrayList;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Slf4j
@Transactional(readOnly = true)
public class CustomerService {

    private final CustomerRepository customerRepository;
    private final CityRepository cityRepository;
    private final CountryRepository countryRepository;
    private final EntityManager entityManager;

    // ─── CREATE ──────────────────────────────────────────────────────────────

    @Transactional
    public CustomerDTO.Detail createCustomer(CustomerDTO.Request request) {
        if (customerRepository.existsByNicNumber(request.getNicNumber())) {
            throw new DuplicateNicException("NIC number already exists: " + request.getNicNumber());
        }

        Customer customer = new Customer();
        populateCustomer(customer, request);

        Customer saved = customerRepository.save(customer);
        return toDetailDTO(saved);
    }

    // ─── UPDATE ──────────────────────────────────────────────────────────────

    @Transactional
    public CustomerDTO.Detail updateCustomer(Long id, CustomerDTO.Request request) {
        Customer customer = customerRepository.findByIdWithAllDetails(id)
                .orElseThrow(() -> new ResourceNotFoundException("Customer not found: " + id));

        if (customerRepository.existsByNicNumberAndIdNot(request.getNicNumber(), id)) {
            throw new DuplicateNicException("NIC number already in use: " + request.getNicNumber());
        }

        customer.setName(request.getName());
        customer.setDateOfBirth(request.getDateOfBirth());
        customer.setNicNumber(request.getNicNumber());

        // Clear and re-add mobile numbers (orphanRemoval handles the deletes)
        customer.getMobileNumbers().clear();
        if (request.getMobileNumbers() != null) {
            request.getMobileNumbers().forEach(num -> {
                MobileNumber mobile = new MobileNumber();
                mobile.setNumber(num);
                mobile.setCustomer(customer);
                customer.getMobileNumbers().add(mobile);
            });
        }

        // Clear and re-add addresses
        customer.getAddresses().clear();
        if (request.getAddresses() != null) {
            request.getAddresses().forEach(addrReq -> {
                Address addr = buildAddress(addrReq, customer);
                customer.getAddresses().add(addr);
            });
        }

        // Update family members
        customer.getFamilyMembers().clear();
        if (request.getFamilyMemberIds() != null) {
            request.getFamilyMemberIds().forEach(fmId -> {
                if (!fmId.equals(id)) {
                    customerRepository.findById(fmId).ifPresent(customer.getFamilyMembers()::add);
                }
            });
        }

        return toDetailDTO(customer);
    }

    // ─── VIEW SINGLE ─────────────────────────────────────────────────────────

    public CustomerDTO.Detail getCustomer(Long id) {
        Customer customer = customerRepository.findByIdWithAllDetails(id)
                .orElseThrow(() -> new ResourceNotFoundException("Customer not found: " + id));
        return toDetailDTO(customer);
    }

    // ─── VIEW ALL (table with pagination) ────────────────────────────────────
    public CustomerDTO.PagedResponse<CustomerDTO.Summary> getAllCustomers(Pageable pageable) {
        Page<Customer> page = customerRepository.findAllPaged(pageable);
        return toPagedResponse(page);
    }

    // ─── SEARCH (with pagination) ───────────────────────────────────────────
    public CustomerDTO.PagedResponse<CustomerDTO.Summary> searchCustomers(String query, Pageable pageable) {
        Page<Customer> page = customerRepository.searchByNameOrNic(query, pageable);
        return toPagedResponse(page);
    }

    // ─── DELETE ──────────────────────────────────────────────────────────────

    @Transactional
    public void deleteCustomer(Long id) {
        Customer customer = customerRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Customer not found: " + id));

        // Clear relationships in BOTH directions in the join table
        entityManager.createNativeQuery("DELETE FROM customer_family WHERE customer_id = :id OR family_member_id = :id")
                .setParameter("id", id)
                .executeUpdate();

        customerRepository.delete(customer);
    }

    // ─── BULK EXCEL IMPORT ────────────────────────────────────────────────────

    @Transactional
    public BulkResultDTO bulkImport(MultipartFile file) throws IOException {
        BulkResultDTO result = new BulkResultDTO();

        // PRE-FETCH MASTER DATA TO MINIMIZE DB CALLS
        java.util.Map<Long, City> cityMap = cityRepository.findAll().stream()
                .collect(Collectors.toMap(City::getId, java.util.function.Function.identity()));
        java.util.Map<Long, Country> countryMap = countryRepository.findAll().stream()
                .collect(Collectors.toMap(Country::getId, java.util.function.Function.identity()));

        try (Workbook workbook = StreamingReader.builder()
                .rowCacheSize(100)
                .bufferSize(4096)
                .open(file.getInputStream())) {

            Sheet sheet = workbook.getSheetAt(0);

            DateTimeFormatter fmt = DateTimeFormatter.ofPattern("yyyy-MM-dd");
            int rowIndex = 0;
            List<RowData> dataBatch = new ArrayList<>();

            for (Row row : sheet) {
                if (rowIndex == 0) {
                    rowIndex++;
                    continue; // Skip header row
                }

                try {
                    String name = getCellString(row, 0);
                    String dob = getCellString(row, 1);
                    String nic = getCellString(row, 2);
                    String mobiles = getCellString(row, 3);

                    if (name.isEmpty() || nic.isEmpty() || dob.isEmpty()) {
                        result.addError(rowIndex + 1, "Name, DOB, and NIC are mandatory");
                    } else {
                        dataBatch.add(new RowData(rowIndex + 1, name, dob, nic, mobiles));
                    }
                } catch (Exception e) {
                    result.addError(rowIndex + 1, "Row parse error: " + e.getMessage());
                }

                if (dataBatch.size() >= 1000) {
                    processBatch(dataBatch, result, fmt, cityMap, countryMap);
                    dataBatch.clear();
                }
                rowIndex++;
            }

            if (!dataBatch.isEmpty()) {
                processBatch(dataBatch, result, fmt, cityMap, countryMap);
                dataBatch.clear();
            }

            result.setTotalRows(rowIndex > 0 ? rowIndex - 1 : 0);
        }
        return result;
    }

    private void processBatch(List<RowData> dataBatch, BulkResultDTO result, DateTimeFormatter fmt, 
                             java.util.Map<Long, City> cityMap, java.util.Map<Long, Country> countryMap) {
        java.util.Set<String> uniqueNics = dataBatch.stream()
                .map(RowData::getNic)
                .filter(nic -> nic != null && !nic.isEmpty())
                .collect(Collectors.toSet());

        java.util.Map<String, Customer> existingMap = customerRepository.findAllByNicNumberIn(uniqueNics).stream()
                .collect(Collectors.toMap(
                    Customer::getNicNumber, 
                    java.util.function.Function.identity(),
                    (existing, replacement) -> existing
                ));

        java.util.Map<String, Customer> batchWorkMap = new java.util.HashMap<>();
        java.util.Map<String, Integer> nicToFirstRow = new java.util.HashMap<>();
        
        for (RowData data : dataBatch) {
            try {
                LocalDate dateOfBirth = LocalDate.parse(data.getDob(), fmt);
                
                Customer customer = batchWorkMap.get(data.getNic());
                if (customer == null) {
                    customer = existingMap.get(data.getNic());
                    if (customer != null) {
                        result.addLog("Row " + data.getRowIndex() + ": Updated existing record (NIC: " + data.getNic() + ")");
                    } else {
                        customer = new Customer();
                    }
                    batchWorkMap.put(data.getNic(), customer);
                    nicToFirstRow.put(data.getNic(), data.getRowIndex());
                } else {
                    result.addLog("Row " + data.getRowIndex() + ": Merged with prior row " + nicToFirstRow.get(data.getNic()) + " (NIC: " + data.getNic() + ")");
                }
                
                customer.setName(data.getName());
                customer.setDateOfBirth(dateOfBirth);
                customer.setNicNumber(data.getNic());

                // Optimized Mobile Number Sync
                customer.getMobileNumbers().clear();
                if (!data.getMobiles().isEmpty()) {
                    for (String num : data.getMobiles().split(",")) {
                        String trimmed = num.trim();
                        if (!trimmed.isEmpty()) {
                            MobileNumber mobile = new MobileNumber();
                            mobile.setNumber(trimmed);
                            mobile.setCustomer(customer);
                            customer.getMobileNumbers().add(mobile);
                        }
                    }
                }
            } catch (Exception e) {
                result.addError(data.getRowIndex(), e.getMessage());
            }
        }

        if (!batchWorkMap.isEmpty()) {
            customerRepository.saveAll(batchWorkMap.values());
            entityManager.flush();
            entityManager.clear();
            result.setSuccessCount(result.getSuccessCount() + batchWorkMap.size());
        }
    }

    @lombok.Data
    @lombok.AllArgsConstructor
    private static class RowData {
        private int rowIndex;
        private String name;
        private String dob;
        private String nic;
        private String mobiles;
    }

    // ─── EXCEL TEMPLATE DOWNLOAD ──────────────────────────────────────────────

    public byte[] generateExcelTemplate() throws IOException {
        try (Workbook workbook = new XSSFWorkbook()) {
            Sheet sheet = workbook.createSheet("Customers");

            // Header row
            Row header = sheet.createRow(0);
            CellStyle headerStyle = workbook.createCellStyle();
            Font boldFont = workbook.createFont();
            boldFont.setBold(true);
            headerStyle.setFont(boldFont);
            headerStyle.setFillForegroundColor(IndexedColors.LIGHT_BLUE.getIndex());
            headerStyle.setFillPattern(FillPatternType.SOLID_FOREGROUND);

            String[] headers = { "Name*", "Date of Birth* (yyyy-MM-dd)", "NIC Number*",
                    "Mobile Numbers (comma-separated)" };
            for (int i = 0; i < headers.length; i++) {
                Cell cell = header.createCell(i);
                cell.setCellValue(headers[i]);
                cell.setCellStyle(headerStyle);
                sheet.setColumnWidth(i, 6000);
            }

            // Sample row
            Row sample = sheet.createRow(1);
            sample.createCell(0).setCellValue("John Doe");
            sample.createCell(1).setCellValue("1990-01-15");
            sample.createCell(2).setCellValue("199012345678");
            sample.createCell(3).setCellValue("+94771234567, +94771234568");

            java.io.ByteArrayOutputStream out = new java.io.ByteArrayOutputStream();
            workbook.write(out);
            return out.toByteArray();
        }
    }

    // ─── PRIVATE HELPERS ──────────────────────────────────────────────────────

    private void populateCustomer(Customer customer, CustomerDTO.Request request) {
        customer.setName(request.getName());
        customer.setDateOfBirth(request.getDateOfBirth());
        customer.setNicNumber(request.getNicNumber());

        // Mobile numbers
        if (request.getMobileNumbers() != null) {
            request.getMobileNumbers().forEach(num -> {
                MobileNumber mobile = new MobileNumber();
                mobile.setNumber(num);
                customer.addMobileNumber(mobile);
            });
        }

        // Addresses
        if (request.getAddresses() != null) {
            request.getAddresses().forEach(addrReq -> {
                Address addr = buildAddress(addrReq, customer);
                customer.getAddresses().add(addr);
            });
        }

        // Family members
        if (request.getFamilyMemberIds() != null) {
            request.getFamilyMemberIds().forEach(fmId -> {
                if (fmId != null) {
                    customerRepository.findById(fmId).ifPresent(customer.getFamilyMembers()::add);
                }
            });
        }
    }

    private Address buildAddress(AddressDTO.Request req, Customer customer) {
        Address addr = new Address();
        addr.setAddressLine1(req.getAddressLine1());
        addr.setAddressLine2(req.getAddressLine2());
        addr.setCustomer(customer);
        if (req.getCityId() != null) {
            cityRepository.findById(req.getCityId()).ifPresent(addr::setCity);
        }
        if (req.getCountryId() != null) {
            countryRepository.findById(req.getCountryId()).ifPresent(addr::setCountry);
        }
        return addr;
    }

    private CustomerDTO.Summary toSummaryDTO(Customer c) {
        CustomerDTO.Summary dto = new CustomerDTO.Summary();
        dto.setId(c.getId());
        dto.setName(c.getName());
        dto.setDateOfBirth(c.getDateOfBirth());
        dto.setNicNumber(c.getNicNumber());
        dto.setMobileNumbers(c.getMobileNumbers().stream()
                .map(MobileNumber::getNumber).collect(Collectors.toList()));
        return dto;
    }

    private CustomerDTO.Detail toDetailDTO(Customer c) {
        CustomerDTO.Detail dto = new CustomerDTO.Detail();
        dto.setId(c.getId());
        dto.setName(c.getName());
        dto.setDateOfBirth(c.getDateOfBirth());
        dto.setNicNumber(c.getNicNumber());
        dto.setMobileNumbers(c.getMobileNumbers().stream()
                .map(MobileNumber::getNumber).collect(Collectors.toList()));

        dto.setAddresses(c.getAddresses().stream().map(a -> {
            AddressDTO.Response addrDto = new AddressDTO.Response();
            addrDto.setId(a.getId());
            addrDto.setAddressLine1(a.getAddressLine1());
            addrDto.setAddressLine2(a.getAddressLine2());
            if (a.getCity() != null) {
                addrDto.setCityName(a.getCity().getName());
                addrDto.setCityId(a.getCity().getId());
            }
            if (a.getCountry() != null) {
                addrDto.setCountryName(a.getCountry().getName());
                addrDto.setCountryId(a.getCountry().getId());
            }
            return addrDto;
        }).collect(Collectors.toList()));

        dto.setFamilyMembers(c.getFamilyMembers().stream().map(fm -> {
            CustomerDTO.FamilyMemberDTO fmDto = new CustomerDTO.FamilyMemberDTO();
            fmDto.setId(fm.getId());
            fmDto.setName(fm.getName());
            fmDto.setNicNumber(fm.getNicNumber());
            return fmDto;
        }).collect(Collectors.toList()));

        return dto;
    }

    private CustomerDTO.PagedResponse<CustomerDTO.Summary> toPagedResponse(Page<Customer> page) {
        CustomerDTO.PagedResponse<CustomerDTO.Summary> response = new CustomerDTO.PagedResponse<>();
        response.setContent(page.getContent().stream().map(this::toSummaryDTO).collect(Collectors.toList()));
        response.setTotalPages(page.getTotalPages());
        response.setTotalElements(page.getTotalElements());
        response.setCurrentPage(page.getNumber());
        response.setPageSize(page.getSize());
        return response;
    }

    private String getCellString(Row row, int col) {
        Cell cell = row.getCell(col);
        if (cell == null)
            return "";
        switch (cell.getCellType()) {
            case STRING:
                return cell.getStringCellValue().trim();
            case NUMERIC:
                if (DateUtil.isCellDateFormatted(cell)) {
                    return cell.getLocalDateTimeCellValue().toLocalDate().toString();
                }
                return String.valueOf((long) cell.getNumericCellValue());
            default:
                return "";
        }
    }
}
