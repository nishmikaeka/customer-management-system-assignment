package com.customer.dto;

import com.fasterxml.jackson.annotation.JsonFormat;
import javax.validation.Valid;
import javax.validation.constraints.NotBlank;
import javax.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;

// ─── Request DTOs ────────────────────────────────────────────────────────────

public class CustomerDTO {

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    public static class Request {
        @NotBlank(message = "Name is mandatory")
        private String name;

        @NotNull(message = "Date of birth is mandatory")
        @JsonFormat(pattern = "yyyy-MM-dd")
        private LocalDate dateOfBirth;

        @NotBlank(message = "NIC number is mandatory")
        private String nicNumber;

        private List<String> mobileNumbers = new ArrayList<>();

        @Valid
        private List<AddressDTO.Request> addresses = new ArrayList<>();

        private List<Long> familyMemberIds = new ArrayList<>();
    }

    // ─── Response DTO (summary for table view) ───────────────────────────────
    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    public static class Summary {
        private Long id;
        private String name;
        @JsonFormat(pattern = "yyyy-MM-dd")
        private LocalDate dateOfBirth;
        private String nicNumber;
        private List<String> mobileNumbers = new ArrayList<>();
    }

    // ─── Response DTO (full detail view) ─────────────────────────────────────
    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    public static class Detail {
        private Long id;
        private String name;
        @JsonFormat(pattern = "yyyy-MM-dd")
        private LocalDate dateOfBirth;
        private String nicNumber;
        private List<String> mobileNumbers = new ArrayList<>();
        private List<AddressDTO.Response> addresses = new ArrayList<>();
        private List<FamilyMemberDTO> familyMembers = new ArrayList<>();
    }

    // ─── Family member embedded DTO ──────────────────────────────────────────
    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    public static class FamilyMemberDTO {
        private Long id;
        private String name;
        private String nicNumber;
    }

    // ─── Paged Response Wrapper ──────────────────────────────────────────────
    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    public static class PagedResponse<T> {
        private List<T> content;
        private int totalPages;
        private long totalElements;
        private int currentPage;
        private int pageSize;
    }
}
