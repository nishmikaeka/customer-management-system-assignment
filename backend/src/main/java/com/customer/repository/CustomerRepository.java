package com.customer.repository;

import com.customer.model.Customer;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface CustomerRepository extends JpaRepository<Customer, Long> {

    boolean existsByNicNumber(String nicNumber);

    boolean existsByNicNumberAndIdNot(String nicNumber, Long id);

    // Fetch customer with mobile numbers in one query (avoids N+1)
    @Query("SELECT DISTINCT c FROM Customer c LEFT JOIN FETCH c.mobileNumbers WHERE c.id = :id")
    Optional<Customer> findByIdWithMobiles(@Param("id") Long id);

    // Fetch full customer detail including addresses, cities, countries, family members
    @Query("SELECT DISTINCT c FROM Customer c " +
            "LEFT JOIN FETCH c.mobileNumbers " +
            "LEFT JOIN FETCH c.addresses a " +
            "LEFT JOIN FETCH a.city " +
            "LEFT JOIN FETCH a.country " +
            "LEFT JOIN FETCH c.familyMembers " +
            "WHERE c.id = :id")
    Optional<Customer> findByIdWithAllDetails(@Param("id") Long id);

    // Summary page query with mobiles (for table listing)
    @Query(value = "SELECT c FROM Customer c",
            countQuery = "SELECT COUNT(c) FROM Customer c")
    Page<Customer> findAllPaged(Pageable pageable);

    // Search by name or NIC with pagination
    @Query("SELECT c FROM Customer c " +
            "WHERE LOWER(c.name) LIKE LOWER(CONCAT('%', :search, '%')) " +
            "OR c.nicNumber LIKE CONCAT('%', :search, '%')")
    Page<Customer> searchByNameOrNic(@Param("search") String search, Pageable pageable);

    // Find by NIC
    Optional<Customer> findByNicNumber(String nicNumber);

    // Batch pre-fetching for bulk import
    @Query("SELECT c FROM Customer c LEFT JOIN FETCH c.mobileNumbers WHERE c.nicNumber IN :nics")
    List<Customer> findAllByNicNumberIn(@Param("nics") java.util.Collection<String> nics);
}
