package com.bookstore.modules.profile.repository;

import com.bookstore.modules.profile.entity.Address;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface AddressRepository extends JpaRepository<Address, String> {

    List<Address> findByUserMaTKOrderByMacDinhDescMaDCAsc(String maTK);

    Optional<Address> findByMaDCAndUserMaTK(String maDC, String maTK);

    long countByUserMaTK(String maTK);
}
