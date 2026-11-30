package com.bookstore.modules.book.repository;

import com.bookstore.modules.book.dto.BookDtos.BookFilter;
import com.bookstore.modules.book.entity.Book;
import jakarta.persistence.criteria.Predicate;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.util.StringUtils;

import java.util.ArrayList;
import java.util.List;

/** Lọc sách động: từ khóa (tên / mã / tác giả), thể loại, khoảng giá [min, max], còn hàng. */
public final class BookSpecifications {

    private BookSpecifications() {
    }

    public static Specification<Book> filter(BookFilter f) {
        return (root, query, cb) -> {
            List<Predicate> predicates = new ArrayList<>();
            if (StringUtils.hasText(f.keyword())) {
                String like = "%" + f.keyword().trim() + "%";
                predicates.add(cb.or(
                        cb.like(root.get("tenSach"), like),
                        cb.like(root.get("maSach"), like),
                        cb.like(root.get("tacGia"), like)));
            }
            if (StringUtils.hasText(f.theLoai())) {
                predicates.add(cb.equal(root.get("theLoai"), f.theLoai().trim()));
            }
            if (f.minPrice() != null) {
                predicates.add(cb.greaterThanOrEqualTo(root.get("giaBia"), f.minPrice()));
            }
            if (f.maxPrice() != null) {
                predicates.add(cb.lessThanOrEqualTo(root.get("giaBia"), f.maxPrice()));
            }
            if (Boolean.TRUE.equals(f.conHang())) {
                predicates.add(cb.greaterThan(root.get("soLuongTon"), 0));
            }
            return cb.and(predicates.toArray(Predicate[]::new));
        };
    }
}
