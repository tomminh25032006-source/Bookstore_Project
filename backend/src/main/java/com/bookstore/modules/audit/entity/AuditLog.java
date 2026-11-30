package com.bookstore.modules.audit.entity;

import com.bookstore.common.enums.AuditAction;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.LocalDateTime;

/** Bảng NHAT_KY_HE_THONG – chỉ thêm mới, ứng dụng không có API sửa / xóa. */
@Entity
@Table(name = "NHAT_KY_HE_THONG")
@Getter
@Setter
@NoArgsConstructor
public class AuditLog {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "MaLog")
    private Long maLog;

    /** Không dùng quan hệ @ManyToOne: log vẫn giữ được khi tên đăng nhập sai (MaTK NULL). */
    @Column(name = "MaTK", length = 10)
    private String maTK;

    @Column(name = "TenDangNhap", length = 50)
    private String tenDangNhap;

    @Enumerated(EnumType.STRING)
    @Column(name = "HanhDong", nullable = false, length = 40)
    private AuditAction hanhDong;

    @Column(name = "DoiTuong", length = 30)
    private String doiTuong;

    @Column(name = "MaDoiTuong", length = 20)
    private String maDoiTuong;

    @Column(name = "NoiDung", length = 500)
    private String noiDung;

    @Column(name = "DiaChiIP", length = 45)
    private String diaChiIP;

    @Column(name = "ThoiGian", nullable = false)
    private LocalDateTime thoiGian;
}
