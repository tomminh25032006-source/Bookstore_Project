package com.bookstore.modules.invoice.repository;

import com.bookstore.modules.invoice.entity.Invoice;
import jakarta.persistence.criteria.Predicate;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.util.StringUtils;

import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;

/** Tra cứu hóa đơn theo khoảng thời gian lập (bao gồm cả ngày "to") và mã hóa đơn / mã đơn / khách. */
public final class InvoiceSpecifications {

    private InvoiceSpecifications() {
    }

    public static Specification<Invoice> filter(LocalDate from, LocalDate to, String keyword) {
        return (root, query, cb) -> {
            List<Predicate> predicates = new ArrayList<>();
            if (from != null) {
                predicates.add(cb.greaterThanOrEqualTo(root.get("ngayLap"), from.atStartOfDay()));
            }
            if (to != null) {
                predicates.add(cb.lessThan(root.get("ngayLap"), to.plusDays(1).atStartOfDay()));
            }
            if (StringUtils.hasText(keyword)) {
                String like = "%" + keyword.trim() + "%";
                predicates.add(cb.or(
                        cb.like(root.get("maHoaDon"), like),
                        cb.like(root.get("order").get("maDon"), like),
                        cb.like(root.get("order").get("user").get("tenDangNhap"), like)));
            }
            return cb.and(predicates.toArray(Predicate[]::new));
        };
    }
}
