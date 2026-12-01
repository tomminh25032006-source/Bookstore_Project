package com.bookstore.modules.order;

import com.bookstore.common.enums.AccountStatus;
import com.bookstore.common.enums.OrderStatus;
import com.bookstore.common.enums.Role;
import com.bookstore.modules.book.entity.Book;
import com.bookstore.modules.order.entity.Order;
import com.bookstore.modules.order.entity.OrderItem;
import com.bookstore.modules.promotion.entity.Promotion;
import com.bookstore.modules.user.entity.User;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;

/** Dữ liệu giống database/scripts/06_seed_data.sql. */
public final class TestData {

    private TestData() {
    }

    public static Book book(String maSach, String tenSach, long giaBia, int ton) {
        return Book.builder().maSach(maSach).tenSach(tenSach).theLoai("Test").tacGia("Test")
                .giaBia(BigDecimal.valueOf(giaBia)).soLuongTon(ton).build();
    }

    public static User customer() {
        return User.builder().maTK("TK003").tenDangNhap("khach01").matKhau("x")
                .vaiTro(Role.CUSTOMER).trangThaiTK(AccountStatus.ACTIVE).build();
    }

    public static User staff() {
        return User.builder().maTK("TK002").tenDangNhap("nv01").hoTen("Trần Thu Hà").matKhau("x")
                .vaiTro(Role.STAFF).trangThaiTK(AccountStatus.ACTIVE).build();
    }

    public static Promotion promotion(String maKM, int percent, LocalDate expiry) {
        Promotion p = new Promotion();
        p.setMaKM(maKM);
        p.setPhanTramGiam(BigDecimal.valueOf(percent));
        p.setNgayHetHan(expiry);
        return p;
    }

    public static Order order(String maDon, OrderStatus status, Promotion promotion, OrderItem... items) {
        Order order = new Order();
        order.setMaDon(maDon);
        order.setUser(customer());
        order.setNgayDat(LocalDateTime.of(2026, 10, 1, 9, 15));
        order.setTrangThai(status);
        order.setKhuyenMai(promotion);
        order.setPhanTramGiam(promotion == null ? BigDecimal.ZERO : promotion.getPhanTramGiam());
        for (OrderItem item : items) {
            item.getId().setMaDon(maDon);
            order.addItem(item);
        }
        return order;
    }

    /** DH001: 2 × Đắc Nhân Tâm (86.000) + 1 × Dế Mèn (45.000) = 217.000. */
    public static Order dh001(OrderStatus status) {
        return order("DH001", status, null,
                new OrderItem(book("S001", "Đắc Nhân Tâm", 86000, 50), 2),
                new OrderItem(book("S003", "Dế Mèn Phiêu Lưu Ký", 45000, 60), 1));
    }

    /** DH002: (79.000 + 189.000) − 10% = 241.200. */
    public static Order dh002(OrderStatus status) {
        return order("DH002", status, promotion("KM10", 10, LocalDate.of(2026, 12, 31)),
                new OrderItem(book("S002", "Nhà Giả Kim", 79000, 40), 1),
                new OrderItem(book("S005", "Sapiens: Lược Sử Loài Người", 189000, 25), 1));
    }

    /** DH003: đặt 10 Clean Code nhưng tồn chỉ có 5. */
    public static Order dh003(OrderStatus status) {
        return order("DH003", status, null,
                new OrderItem(book("S006", "Clean Code", 450000, 5), 10));
    }
}
