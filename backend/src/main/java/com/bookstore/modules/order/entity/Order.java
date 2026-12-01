package com.bookstore.modules.order.entity;

import com.bookstore.common.converter.OrderStatusConverter;
import com.bookstore.common.converter.PaymentMethodConverter;
import com.bookstore.common.converter.PaymentStatusConverter;
import com.bookstore.common.entity.AssignedIdEntity;
import com.bookstore.common.enums.OrderStatus;
import com.bookstore.common.enums.PaymentMethod;
import com.bookstore.common.enums.PaymentStatus;
import com.bookstore.modules.promotion.entity.Promotion;
import com.bookstore.modules.user.entity.User;
import jakarta.persistence.CascadeType;
import jakarta.persistence.Column;
import jakarta.persistence.Convert;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.OneToMany;
import jakarta.persistence.Table;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

/**
 * Bảng DON_HANG. Tên entity trong JPQL là "DonHang" vì "Order" trùng từ khóa ORDER.
 */
@Entity(name = "DonHang")
@Table(name = "DON_HANG")
@Getter
@Setter
@NoArgsConstructor
public class Order extends AssignedIdEntity {

    @Id
    @Column(name = "MaDon", length = 10)
    private String maDon;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "MaTK", nullable = false)
    private User user;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "MaKM")
    private Promotion khuyenMai;

    // Chụp cứng % giảm tại thời điểm đặt để sửa mã KM sau này không làm đổi tiền đơn cũ
    @Column(name = "PhanTramGiam", nullable = false, precision = 5, scale = 2)
    private BigDecimal phanTramGiam = BigDecimal.ZERO;

    @Column(name = "NgayDat", nullable = false)
    private LocalDateTime ngayDat;

    @Convert(converter = OrderStatusConverter.class)
    @Column(name = "TrangThai", nullable = false)
    private OrderStatus trangThai;

    // ----- Giao hàng: chép từ sổ địa chỉ tại thời điểm đặt -----
    @Column(name = "TenNguoiNhan", length = 100)
    private String tenNguoiNhan;

    @Column(name = "SdtNguoiNhan", length = 15)
    private String sdtNguoiNhan;

    @Column(name = "DiaChiGiao", length = 500)
    private String diaChiGiao;

    @Column(name = "GhiChu", length = 255)
    private String ghiChu;

    /** Lý do hủy (nhân viên hủy, khách tự hủy, giao thất bại) – bắt buộc khi hủy. */
    @Column(name = "LyDoHuy", length = 255)
    private String lyDoHuy;

    // ----- Thanh toán -----
    @Convert(converter = PaymentMethodConverter.class)
    @Column(name = "PhuongThucTT", nullable = false)
    private PaymentMethod phuongThucTT = PaymentMethod.COD;

    @Convert(converter = PaymentStatusConverter.class)
    @Column(name = "TrangThaiTT", nullable = false)
    private PaymentStatus trangThaiTT = PaymentStatus.UNPAID;

    @OneToMany(mappedBy = "order", cascade = CascadeType.ALL, orphanRemoval = true)
    private List<OrderItem> items = new ArrayList<>();

    public boolean isPaid() {
        return trangThaiTT == PaymentStatus.PAID;
    }

    public void addItem(OrderItem item) {
        item.setOrder(this);
        items.add(item);
    }

    @Override
    public String getId() {
        return maDon;
    }
}
