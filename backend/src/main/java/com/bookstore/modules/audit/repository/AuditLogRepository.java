package com.bookstore.modules.audit.repository;

import com.bookstore.common.enums.AuditAction;
import com.bookstore.modules.audit.entity.AuditLog;
import jakarta.persistence.criteria.Predicate;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.util.StringUtils;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

public interface AuditLogRepository extends JpaRepository<AuditLog, Long>, JpaSpecificationExecutor<AuditLog> {

    long countByThoiGianGreaterThanEqual(LocalDateTime from);

    long countByHanhDongAndThoiGianGreaterThanEqual(AuditAction hanhDong, LocalDateTime from);

    List<AuditLog> findTop10ByOrderByThoiGianDescMaLogDesc();

    /** Lọc nhật ký: từ khóa (tên đăng nhập / mã đối tượng / nội dung), hành động, khoảng thời gian. */
    static Specification<AuditLog> filter(String keyword, AuditAction hanhDong, LocalDate from, LocalDate to) {
        return (root, query, cb) -> {
            List<Predicate> predicates = new ArrayList<>();
            if (StringUtils.hasText(keyword)) {
                String like = "%" + keyword.trim() + "%";
                predicates.add(cb.or(
                        cb.like(root.get("tenDangNhap"), like),
                        cb.like(root.get("maDoiTuong"), like),
                        cb.like(root.get("noiDung"), like)));
            }
            if (hanhDong != null) {
                predicates.add(cb.equal(root.get("hanhDong"), hanhDong));
            }
            if (from != null) {
                predicates.add(cb.greaterThanOrEqualTo(root.get("thoiGian"), from.atStartOfDay()));
            }
            if (to != null) {
                predicates.add(cb.lessThan(root.get("thoiGian"), to.plusDays(1).atStartOfDay()));
            }
            return cb.and(predicates.toArray(Predicate[]::new));
        };
    }
}
