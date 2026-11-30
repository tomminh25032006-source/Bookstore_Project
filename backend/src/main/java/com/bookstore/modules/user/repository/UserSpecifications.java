package com.bookstore.modules.user.repository;

import com.bookstore.common.enums.AccountStatus;
import com.bookstore.common.enums.Role;
import com.bookstore.modules.user.entity.User;
import jakarta.persistence.criteria.Predicate;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.util.StringUtils;

import java.util.ArrayList;
import java.util.List;

public final class UserSpecifications {

    private UserSpecifications() {
    }

    public static Specification<User> filter(String keyword, Role vaiTro, AccountStatus trangThai) {
        return (root, query, cb) -> {
            List<Predicate> predicates = new ArrayList<>();
            if (StringUtils.hasText(keyword)) {
                String like = "%" + keyword.trim() + "%";
                predicates.add(cb.or(cb.like(root.get("tenDangNhap"), like), cb.like(root.get("maTK"), like)));
            }
            if (vaiTro != null) {
                predicates.add(cb.equal(root.get("vaiTro"), vaiTro));
            }
            if (trangThai != null) {
                predicates.add(cb.equal(root.get("trangThaiTK"), trangThai));
            }
            return cb.and(predicates.toArray(Predicate[]::new));
        };
    }
}
