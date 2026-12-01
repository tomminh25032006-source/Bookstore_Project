package com.bookstore.modules.invoice.entity;

import com.bookstore.common.entity.AssignedIdEntity;
import com.bookstore.modules.order.entity.Order;
import com.bookstore.modules.user.entity.User;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.OneToOne;
import jakarta.persistence.Table;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.math.BigDecimal;
import java.time.LocalDateTime;

/** Bảng HOA_DON – quan hệ 1–1 với DON_HANG (MaDon UNIQUE), ghi nhận nhân viên lập hóa đơn. */
@Entity
@Table(name = "HOA_DON")
@Getter
@Setter
@NoArgsConstructor
public class Invoice extends AssignedIdEntity {

    @Id
    @Column(name = "MaHoaDon", length = 10)
    private String maHoaDon;

    @OneToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "MaDon", nullable = false, unique = true)
    private Order order;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "MaNV")
    private User nhanVien;

    @Column(name = "TongTien", nullable = false, precision = 18, scale = 0)
    private BigDecimal tongTien;

    @Column(name = "NgayLap", nullable = false)
    private LocalDateTime ngayLap;

    @Override
    public String getId() {
        return maHoaDon;
    }
}
