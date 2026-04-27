package com.customer.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.ArrayList;
import java.util.List;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class BulkResultDTO {
    private int totalRows;
    private int successCount;
    private int failedCount;
    private List<String> errors = new ArrayList<>();
    private List<String> logs = new ArrayList<>();

    public void addError(int rowNum, String message) {
        this.errors.add("Row " + rowNum + ": " + message);
        this.failedCount++;
    }

    public void addLog(String message) {
        this.logs.add(message);
    }
}
