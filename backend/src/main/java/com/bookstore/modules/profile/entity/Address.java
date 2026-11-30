package com.bookstore.modules.profile.entity;

import com.bookstore.common.entity.AssignedIdEntity;
import com.bookstore.modules.user.entity.User;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

/** Bảng DIA_CHI – sổ địa chỉ giao hàng của người mua. */
@Entity
@Table(name = "DIA_CHI")
@Getter
@Setter
@NoArgsConstructor
public class Address extends AssignedIdEntity {

    @Id
    @Column(name = "MaDC", length = 10)
    private String maDC;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "MaTK", nullable = false)
    private User user;

    @Column(name = "TenNguoiNhan", nullable = false, length = 100)
    private String tenNguoiNhan;

    @Column(name = "SoDienThoai", nullable = false, length = 15)
    private String soDienThoai;

    @Column(name = "DiaChiCuThe", nullable = false, length = 255)
    private String diaChiCuThe;

    @Column(name = "PhuongXa", nullable = false, length = 100)
    private String phuongXa;

    @Column(name = "TinhThanh", nullable = false, length = 100)
    private String tinhThanh;

    @Column(name = "MacDinh", nullable = false)
    private boolean macDinh;

    /** "273 An Dương Vương, Phường Chợ Quán, TP. Hồ Chí Minh" – dạng chép vào DON_HANG.DiaChiGiao. */
    public String getDiaChiDayDu() {
        return diaChiCuThe + ", " + phuongXa + ", " + tinhThanh;
    }

    @Override
    public String getId() {
        return maDC;
    }
}
