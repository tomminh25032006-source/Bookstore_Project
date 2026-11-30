package com.bookstore.common.enums;

import lombok.Getter;

import java.util.Arrays;

/** Phương thức thanh toán – dbValue là giá trị lưu trong cột DON_HANG.PhuongThucTT. */
@Getter
public enum PaymentMethod {
    COD("Thanh toán khi nhận hàng"),
    BANK_TRANSFER("Chuyển khoản");

    private final String dbValue;

    PaymentMethod(String dbValue) {
        this.dbValue = dbValue;
    }

    public static PaymentMethod fromDbValue(String value) {
        return Arrays.stream(values())
                .filter(m -> m.dbValue.equals(value))
                .findFirst()
                .orElseThrow(() -> new IllegalArgumentException("Phương thức thanh toán không hợp lệ: " + value));
    }
}
