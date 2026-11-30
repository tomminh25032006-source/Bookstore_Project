package com.bookstore.modules.book.entity;

import com.bookstore.common.entity.AssignedIdEntity;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.math.BigDecimal;

/**
 * Bảng SACH. Lưu ý: SoLuongTon bị trigger trg_DonHang_CapNhatKho thay đổi khi duyệt/hủy đơn,
 * ứng dụng không tự cộng/trừ cột này trong luồng đơn hàng.
 */
@Entity
@Table(name = "SACH")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Book extends AssignedIdEntity {

    @Id
    @Column(name = "MaSach", length = 10)
    private String maSach;

    @Column(name = "TenSach", nullable = false, length = 200)
    private String tenSach;

    @Column(name = "TheLoai", nullable = false, length = 100)
    private String theLoai;

    @Column(name = "TacGia", nullable = false, length = 100)
    private String tacGia;

    @Column(name = "NhaXuatBan", length = 100)
    private String nhaXuatBan;

    @Column(name = "GiaBia", nullable = false, precision = 18, scale = 0)
    private BigDecimal giaBia;

    @Column(name = "SoLuongTon", nullable = false)
    private Integer soLuongTon;

    /** Đường dẫn ảnh bìa: "/covers/S001.jpg" (ảnh trong frontend/public) hoặc URL đầy đủ. */
    @Column(name = "AnhBia", length = 500)
    private String anhBia;

    @Override
    public String getId() {
        return maSach;
    }
}
