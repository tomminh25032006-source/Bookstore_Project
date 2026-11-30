package com.bookstore.common.enums;

import lombok.Getter;

import java.util.Arrays;

/** Vai trò người dùng – dbValue là giá trị lưu trong cột NGUOI_DUNG.VaiTro. */
@Getter
public enum Role {
    ADMIN("Admin"),
    STAFF("Nhân viên bán hàng"),
    CUSTOMER("Người mua hàng");

    private final String dbValue;

    Role(String dbValue) {
        this.dbValue = dbValue;
    }

    public String authority() {
        return "ROLE_" + name();
    }

    public static Role fromDbValue(String value) {
        return Arrays.stream(values())
                .filter(r -> r.dbValue.equals(value))
                .findFirst()
                .orElseThrow(() -> new IllegalArgumentException("Vai trò không hợp lệ: " + value));
    }
}
