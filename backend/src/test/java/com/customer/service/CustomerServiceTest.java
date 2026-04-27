package com.customer.service;

import com.customer.dto.CustomerDTO;
import com.customer.exception.DuplicateNicException;
import com.customer.model.Customer;
import com.customer.repository.CityRepository;
import com.customer.repository.CountryRepository;
import com.customer.repository.CustomerRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import javax.persistence.EntityManager;
import java.time.LocalDate;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
public class CustomerServiceTest {

    @Mock
    private CustomerRepository customerRepository;
    
    @Mock
    private CityRepository cityRepository;
    
    @Mock
    private CountryRepository countryRepository;
    
    @Mock
    private EntityManager entityManager;

    @InjectMocks
    private CustomerService customerService;

    private CustomerDTO.Request sampleRequest;

    @BeforeEach
    public void setup() {
        sampleRequest = new CustomerDTO.Request();
        sampleRequest.setName("Jane Doe");
        sampleRequest.setNicNumber("123456789V");
        sampleRequest.setDateOfBirth(LocalDate.of(1995, 5, 10));
    }

    @Test
    public void testCreateCustomer_Success() {
        // Arrange
        when(customerRepository.existsByNicNumber(anyString())).thenReturn(false);
        Customer savedCustomer = new Customer();
        savedCustomer.setId(1L);
        savedCustomer.setName(sampleRequest.getName());
        savedCustomer.setNicNumber(sampleRequest.getNicNumber());
        when(customerRepository.save(any(Customer.class))).thenReturn(savedCustomer);

        // Act
        CustomerDTO.Detail response = customerService.createCustomer(sampleRequest);

        // Assert
        assertNotNull(response);
        assertEquals("Jane Doe", response.getName());
        verify(customerRepository, times(1)).save(any(Customer.class));
    }

    @Test
    public void testCreateCustomer_DuplicateNic_ThrowsException() {
        // Arrange
        when(customerRepository.existsByNicNumber(sampleRequest.getNicNumber())).thenReturn(true);

        // Act & Assert
        assertThrows(DuplicateNicException.class, () -> {
            customerService.createCustomer(sampleRequest);
        });
        verify(customerRepository, never()).save(any(Customer.class));
    }

    @Test
    public void testGetCustomer_NotFound_ThrowsException() {
        // Arrange
        when(customerRepository.findByIdWithAllDetails(1L)).thenReturn(Optional.empty());

        // Act & Assert
        assertThrows(RuntimeException.class, () -> {
            customerService.getCustomer(1L);
        });
    }
}
