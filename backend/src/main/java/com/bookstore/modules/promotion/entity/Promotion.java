package com.bookstore.modules.promotion.entity;

import com.bookstore.common.entity.AssignedIdEntity;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.math.BigDecimal;
import java.time.LocalDate;

/** Bảng KHUYEN_MAI. */
@Entity
@Table(name = "KHUYEN_MAI")
@Getter
@Setter
@NoArgsConstructor
public class Promotion extends AssignedIdEntity {

    @Id
    @Column(name = "MaKM", length = 10)
    private String maKM;

    @Column(name = "PhanTramGiam", nullable = false, precision = 5, scale = 2)
    private BigDecimal phanTramGiam;

    @Column(name = "NgayHetHan", nullable = false)
    private LocalDate ngayHetHan;

    /** BR-11: mã còn hạn khi ngày hết hạn chưa qua (tính cả ngày hết hạn). */
    public boolean isValidOn(LocalDate date) {
        return !ngayHetHan.isBefore(date);
    }

    @Override
    public String getId() {
        return maKM;
    }
}
