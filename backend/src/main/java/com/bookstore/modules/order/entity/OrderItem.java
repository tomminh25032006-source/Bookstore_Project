package com.bookstore.modules.order.entity;

import com.bookstore.modules.book.entity.Book;
import jakarta.persistence.Column;
import jakarta.persistence.EmbeddedId;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.MapsId;
import jakarta.persistence.Table;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.math.BigDecimal;

/** Bảng CHI_TIET_DON_HANG. DonGiaBan = giá bìa tại thời điểm đặt (BR-10). */
@Entity
@Table(name = "CHI_TIET_DON_HANG")
@Getter
@Setter
@NoArgsConstructor
public class OrderItem {

    @EmbeddedId
    private OrderItemId id = new OrderItemId();

    @MapsId("maDon")
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "MaDon")
    private Order order;

    @MapsId("maSach")
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "MaSach")
    private Book book;

    @Column(name = "SoLuong", nullable = false)
    private Integer soLuong;

    @Column(name = "DonGiaBan", nullable = false, precision = 18, scale = 0)
    private BigDecimal donGiaBan;

    public OrderItem(Book book, int soLuong) {
        this.book = book;
        this.soLuong = soLuong;
        this.donGiaBan = book.getGiaBia();
        this.id.setMaSach(book.getMaSach());
    }

    public BigDecimal getThanhTien() {
        return donGiaBan.multiply(BigDecimal.valueOf(soLuong));
    }
}
