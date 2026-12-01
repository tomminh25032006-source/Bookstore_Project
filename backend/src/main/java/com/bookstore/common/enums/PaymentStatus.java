package com.bookstore.common.enums;

import lombok.Getter;

import java.util.Arrays;

/** Trạng thái thanh toán – dbValue là giá trị lưu trong cột DON_HANG.TrangThaiTT. */
@Getter
public enum PaymentStatus {
    UNPAID("Chưa thanh toán"),
    PAID("Đã thanh toán"),
    PENDING_REFUND("Chờ hoàn tiền"),
    REFUNDED("Đã hoàn tiền");

    private final String dbValue;

    PaymentStatus(String dbValue) {
        this.dbValue = dbValue;
    }

    public static PaymentStatus fromDbValue(String value) {
        return Arrays.stream(values())
                .filter(s -> s.dbValue.equals(value))
                .findFirst()
                .orElseThrow(() -> new IllegalArgumentException("Trạng thái thanh toán không hợp lệ: " + value));
    }
}
