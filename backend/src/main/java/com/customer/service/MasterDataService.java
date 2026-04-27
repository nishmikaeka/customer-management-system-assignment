package com.customer.service;

import com.customer.repository.CityRepository;
import com.customer.repository.CountryRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class MasterDataService {

    private final CityRepository cityRepository;
    private final CountryRepository countryRepository;

    public List<Map<String, Object>> getAllCountries() {
        return countryRepository.findAll().stream().map(c -> {
            Map<String, Object> map = new java.util.HashMap<>();
            map.put("id", c.getId());
            map.put("name", c.getName());
            return map;
        }).collect(Collectors.toList());
    }

    public List<Map<String, Object>> getAllCities() {
        return cityRepository.findAllWithCountry().stream().map(c -> {
            Map<String, Object> map = new java.util.HashMap<>();
            map.put("id", c.getId());
            map.put("name", c.getName());
            map.put("countryId", c.getCountry().getId());
            map.put("countryName", c.getCountry().getName());
            return map;
        }).collect(Collectors.toList());
    }

    public Map<String, List<Map<String, Object>>> getFullMasterData() {
        Map<String, List<Map<String, Object>>> data = new java.util.HashMap<>();
        data.put("countries", getAllCountries());
        data.put("cities", getAllCities());
        return data;
    }
}
