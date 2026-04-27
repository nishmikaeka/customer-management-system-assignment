package com.customer.model;

import javax.persistence.*; // Use javax, not jakarta
import lombok.*;
import java.time.LocalDate;
import java.util.HashSet;
import java.util.Set;

@Entity
@Table(name = "customer", indexes = {
        @Index(name = "idx_nic_number", columnList = "nic_number", unique = true),
        @Index(name = "idx_customer_name", columnList = "name")
})
@Data
@NoArgsConstructor
@AllArgsConstructor
@ToString(exclude = { "mobileNumbers", "addresses", "familyMembers" })
@EqualsAndHashCode(exclude = { "mobileNumbers", "addresses", "familyMembers" })
public class Customer {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String name;

    @Column(name = "date_of_birth", nullable = false)
    private LocalDate dateOfBirth;

    @Column(name = "nic_number", nullable = false, unique = true)
    private String nicNumber;

    @OneToMany(mappedBy = "customer", cascade = CascadeType.ALL, orphanRemoval = true)
    private Set<MobileNumber> mobileNumbers = new HashSet<>();

    @OneToMany(mappedBy = "customer", cascade = CascadeType.ALL, orphanRemoval = true)
    private Set<Address> addresses = new HashSet<>();

    @ManyToMany
    @JoinTable(name = "customer_family", joinColumns = @JoinColumn(name = "customer_id"), inverseJoinColumns = @JoinColumn(name = "family_member_id"))
    private Set<Customer> familyMembers = new HashSet<>();

    // Helper methods
    public void addMobileNumber(MobileNumber phone) {
        phone.setCustomer(this);
        this.mobileNumbers.add(phone);
    }

    public void addAddress(Address address) {
        address.setCustomer(this);
        this.addresses.add(address);
    }
}