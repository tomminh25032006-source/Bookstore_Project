package com.bookstore.common.enums;

import lombok.Getter;

import java.util.Arrays;

/**
 * Trạng thái đơn hàng – dbValue là giá trị lưu trong cột DON_HANG.TrangThai.
 * Luồng: Chờ duyệt → Đã duyệt → Đang giao → Hoàn thành; hủy được từ Chờ duyệt, Đã duyệt (NV hủy)
 * hoặc Đang giao (giao thất bại).
 */
@Getter
public enum OrderStatus {
    PENDING("Chờ duyệt"),
    APPROVED("Đã duyệt"),
    SHIPPING("Đang giao"),
    COMPLETED("Hoàn thành"),
    CANCELLED("Đã hủy");

    private final String dbValue;

    OrderStatus(String dbValue) {
        this.dbValue = dbValue;
    }

    public static OrderStatus fromDbValue(String value) {
        return Arrays.stream(values())
                .filter(s -> s.dbValue.equals(value))
                .findFirst()
                .orElseThrow(() -> new IllegalArgumentException("Trạng thái đơn không hợp lệ: " + value));
    }
}
