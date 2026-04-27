package com.customer.config;

import com.customer.model.*;
import com.customer.repository.*;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.Arrays;
import java.util.List;
import java.util.Random;

@Component
@RequiredArgsConstructor
@Slf4j
public class DataSeeder implements CommandLineRunner {

    private final CountryRepository countryRepository;
    private final CityRepository cityRepository;
    private final CustomerRepository customerRepository;

    @Override
    @Transactional
    public void run(String... args) throws Exception {
        if (countryRepository.count() == 0) {
            log.info("Seeding initial master data...");
            Country sriLanka = createCountry("Sri Lanka");
            createCountry("India");
            createCountry("USA");
            createCountry("UK");
            createCountry("Australia");

            seedSriLankanCities(sriLanka);
            log.info("Master data seeding complete.");
        }

        if (customerRepository.count() == 0) {
            log.info("Seeding 50 sample customers...");
            seedCustomers(50);
            log.info("Customer seeding complete.");
        }
    }

    private Country createCountry(String name) {
        Country c = new Country();
        c.setName(name);
        return countryRepository.save(c);
    }

    private void seedSriLankanCities(Country country) {
        List<String> cities = Arrays.asList(
            "Colombo", "Kandy", "Galle", "Jaffna", "Negombo", 
            "Anuradhapura", "Ratnapura", "Badulla", "Matara", 
            "Angunakolapelessa", "Batticaloa", "Kurunegala"
        );
        
        for (String cityName : cities) {
            City city = new City();
            city.setName(cityName);
            city.setCountry(country);
            cityRepository.save(city);
        }
    }

    private void seedCustomers(int count) {
        Random random = new Random();
        List<City> allCities = cityRepository.findAll();
        
        String[] firstNames = {"John", "Jane", "Alice", "Bob", "Charlie", "David", "Eve", "Frank", "Grace", "Heidi", "Kamal", "Sunil", "Nimal", "Aruni", "Dilrukshi"};
        String[] lastNames = {"Smith", "Doe", "Johnson", "Brown", "Williams", "Perera", "Silva", "Fernando", "Jayawardena", "Gunawardena"};

        for (int i = 1; i <= count; i++) {
            Customer c = new Customer();
            String firstName = firstNames[random.nextInt(firstNames.length)];
            String lastName = lastNames[random.nextInt(lastNames.length)];
            c.setName(firstName + " " + lastName + " (" + i + ")");
            c.setDateOfBirth(LocalDate.now().minusYears(20 + random.nextInt(40)).minusDays(random.nextInt(365)));
            c.setNicNumber(String.format("%09dV", 100000000 + i)); // Simple unique NIC format

            // Mobile
            MobileNumber m = new MobileNumber();
            m.setNumber("+9477" + String.format("%07d", 1000000 + i));
            c.addMobileNumber(m);

            // Address
            Address a = new Address();
            a.setAddressLine1(i + "/A, Random Street");
            a.setAddressLine2("Area " + (i % 5));
            City city = allCities.get(random.nextInt(allCities.size()));
            a.setCity(city);
            a.setCountry(city.getCountry());
            c.addAddress(a);

            customerRepository.save(c);
        }
    }
}
