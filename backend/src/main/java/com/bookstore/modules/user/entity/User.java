package com.bookstore.modules.user.entity;

import com.bookstore.common.converter.AccountStatusConverter;
import com.bookstore.common.converter.RoleConverter;
import com.bookstore.common.entity.AssignedIdEntity;
import com.bookstore.common.enums.AccountStatus;
import com.bookstore.common.enums.Role;
import jakarta.persistence.Column;
import jakarta.persistence.Convert;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.LocalDate;

/** Bảng NGUOI_DUNG. */
@Entity
@Table(name = "NGUOI_DUNG")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class User extends AssignedIdEntity {

    @Id
    @Column(name = "MaTK", length = 10)
    private String maTK;

    @Column(name = "TenDangNhap", nullable = false, unique = true, length = 50)
    private String tenDangNhap;

    @Column(name = "MatKhau", nullable = false)
    private String matKhau;

    @Convert(converter = RoleConverter.class)
    @Column(name = "VaiTro", nullable = false)
    private Role vaiTro;

    @Convert(converter = AccountStatusConverter.class)
    @Column(name = "TrangThaiTK", nullable = false)
    private AccountStatus trangThaiTK;

    @Column(name = "HoTen", length = 100)
    private String hoTen;

    @Column(name = "SoDienThoai", length = 15)
    private String soDienThoai;

    @Column(name = "Email", length = 100)
    private String email;

    @Column(name = "GioiTinh", length = 10)
    private String gioiTinh;

    @Column(name = "NgaySinh")
    private LocalDate ngaySinh;

    @Column(name = "CCCD", length = 12)
    private String cccd;

    @Override
    public String getId() {
        return maTK;
    }
}
