package com.bookstore.modules.order.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Embeddable;
import lombok.AllArgsConstructor;
import lombok.EqualsAndHashCode;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.io.Serializable;

/** Khóa kép (MaDon, MaSach) của CHI_TIET_DON_HANG. */
@Embeddable
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@EqualsAndHashCode
public class OrderItemId implements Serializable {

    @Column(name = "MaDon", length = 10)
    private String maDon;

    @Column(name = "MaSach", length = 10)
    private String maSach;
}
