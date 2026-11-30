package com.bookstore.common.util;

import java.math.BigDecimal;
import java.math.RoundingMode;

/** Tiền VNĐ lưu DECIMAL(18,0) – luôn làm tròn về đồng. */
public final class MoneyUtils {

    private static final BigDecimal HUNDRED = BigDecimal.valueOf(100);

    private MoneyUtils() {
    }

    public static BigDecimal round(BigDecimal amount) {
        return amount.setScale(0, RoundingMode.HALF_UP);
    }

    /** 125000 → "125.000đ" (dùng trong thông báo lỗi và nhật ký). */
    public static String format(BigDecimal amount) {
        return String.format("%,d", round(amount).longValueExact()).replace(',', '.') + "đ";
    }

    /** amount × percent / 100, làm tròn về đồng. */
    public static BigDecimal percentOf(BigDecimal amount, BigDecimal percent) {
        return round(amount.multiply(percent).divide(HUNDRED, 4, RoundingMode.HALF_UP));
    }
}
