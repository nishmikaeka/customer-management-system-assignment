package com.customer.controller;

import com.customer.service.MasterDataService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/master")
@RequiredArgsConstructor
@CrossOrigin(origins = "*")
public class MasterDataController {

    private final MasterDataService masterDataService;

    @GetMapping("/countries")
    public ResponseEntity<List<Map<String, Object>>> getCountries() {
        return ResponseEntity.ok(masterDataService.getAllCountries());
    }

    @GetMapping("/all")
    public ResponseEntity<Map<String, List<Map<String, Object>>>> getAllMasterData() {
        return ResponseEntity.ok(masterDataService.getFullMasterData());
    }
}
