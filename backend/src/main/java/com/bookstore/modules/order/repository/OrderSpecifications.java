package com.bookstore.modules.order.repository;

import com.bookstore.modules.invoice.entity.Invoice;
import com.bookstore.modules.order.dto.OrderDtos.OrderFilter;
import com.bookstore.modules.order.entity.Order;
import jakarta.persistence.criteria.Predicate;
import jakarta.persistence.criteria.Root;
import jakarta.persistence.criteria.Subquery;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.util.StringUtils;

import java.util.ArrayList;
import java.util.List;

public final class OrderSpecifications {

    private OrderSpecifications() {
    }

    public static Specification<Order> filter(OrderFilter f) {
        return (root, query, cb) -> {
            List<Predicate> predicates = new ArrayList<>();
            if (StringUtils.hasText(f.maTK())) {
                predicates.add(cb.equal(root.get("user").get("maTK"), f.maTK()));
            }
            if (f.trangThai() != null) {
                predicates.add(cb.equal(root.get("trangThai"), f.trangThai()));
            }
            if (StringUtils.hasText(f.keyword())) {
                String like = "%" + f.keyword().trim() + "%";
                predicates.add(cb.or(
                        cb.like(root.get("maDon"), like),
                        cb.like(root.get("user").get("tenDangNhap"), like)));
            }
            if (f.from() != null) {
                predicates.add(cb.greaterThanOrEqualTo(root.get("ngayDat"), f.from().atStartOfDay()));
            }
            if (f.to() != null) {
                predicates.add(cb.lessThan(root.get("ngayDat"), f.to().plusDays(1).atStartOfDay()));
            }
            if (f.phuongThucTT() != null) {
                predicates.add(cb.equal(root.get("phuongThucTT"), f.phuongThucTT()));
            }
            if (f.trangThaiTT() != null) {
                predicates.add(cb.equal(root.get("trangThaiTT"), f.trangThaiTT()));
            }
            if (Boolean.TRUE.equals(f.chuaCoHoaDon())) {
                Subquery<String> sub = query.subquery(String.class);
                Root<Invoice> invoice = sub.from(Invoice.class);
                sub.select(invoice.get("maHoaDon")).where(cb.equal(invoice.get("order"), root));
                predicates.add(cb.not(cb.exists(sub)));
            }
            return cb.and(predicates.toArray(Predicate[]::new));
        };
    }
}
