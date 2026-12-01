package com.bookstore.modules.invoice.repository;

import com.bookstore.modules.invoice.entity.Invoice;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;

import java.util.Collection;
import java.util.List;
import java.util.Optional;

public interface InvoiceRepository extends JpaRepository<Invoice, String>, JpaSpecificationExecutor<Invoice> {

    boolean existsByOrderMaDon(String maDon);

    Optional<Invoice> findByOrderMaDon(String maDon);

    @EntityGraph(attributePaths = {"nhanVien", "order"})
    Optional<Invoice> findWithStaffByMaHoaDon(String maHoaDon);

    @EntityGraph(attributePaths = {"nhanVien", "order"})
    Optional<Invoice> findWithStaffByOrderMaDon(String maDon);

    List<Invoice> findByOrderMaDonIn(Collection<String> maDons);

    @Override
    @EntityGraph(attributePaths = {"order", "order.user", "nhanVien"})
    Page<Invoice> findAll(Specification<Invoice> spec, Pageable pageable);
}
