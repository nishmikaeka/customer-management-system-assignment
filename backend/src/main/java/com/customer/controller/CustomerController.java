package com.customer.controller;

import com.customer.dto.BulkResultDTO;
import com.customer.dto.CustomerDTO;
import com.customer.service.CustomerService;
import javax.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.util.List;

@RestController
@RequestMapping("/api/customers")
@RequiredArgsConstructor
@CrossOrigin(origins = "*")
public class CustomerController {

    private final CustomerService customerService;

    // GET all (table view with pagination)
    @GetMapping
    public ResponseEntity<CustomerDTO.PagedResponse<CustomerDTO.Summary>> getAll(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size,
            @RequestParam(required = false) String search) {
        
        Pageable pageable = PageRequest.of(page, size, Sort.by("id").descending());
        
        if (search != null && !search.isBlank()) {
            return ResponseEntity.ok(customerService.searchCustomers(search, pageable));
        }
        return ResponseEntity.ok(customerService.getAllCustomers(pageable));
    }

    // GET single (detail view)
    @GetMapping("/{id}")
    public ResponseEntity<CustomerDTO.Detail> getOne(@PathVariable Long id) {
        return ResponseEntity.ok(customerService.getCustomer(id));
    }

    // POST create
    @PostMapping
    public ResponseEntity<CustomerDTO.Detail> create(@Valid @RequestBody CustomerDTO.Request request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(customerService.createCustomer(request));
    }

    // PUT update
    @PutMapping("/{id}")
    public ResponseEntity<CustomerDTO.Detail> update(
            @PathVariable Long id,
            @Valid @RequestBody CustomerDTO.Request request) {
        return ResponseEntity.ok(customerService.updateCustomer(id, request));
    }

    // DELETE
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        customerService.deleteCustomer(id);
        return ResponseEntity.noContent().build();
    }

    // POST bulk import via Excel
    @PostMapping("/bulk-import")
    public ResponseEntity<BulkResultDTO> bulkImport(@RequestParam("file") MultipartFile file) throws IOException {
        return ResponseEntity.ok(customerService.bulkImport(file));
    }

    // GET Excel template for bulk import
    @GetMapping("/bulk-template")
    public ResponseEntity<byte[]> downloadTemplate() throws IOException {
        byte[] template = customerService.generateExcelTemplate();
        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(
                MediaType.parseMediaType("application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"));
        headers.setContentDispositionFormData("attachment", "customer_import_template.xlsx");
        return ResponseEntity.ok().headers(headers).body(template);
    }
}
