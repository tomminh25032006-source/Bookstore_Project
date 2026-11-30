package com.bookstore.common.enums;

import lombok.Getter;

import java.util.Arrays;

/** Trạng thái tài khoản – dbValue là giá trị lưu trong cột NGUOI_DUNG.TrangThaiTK. */
@Getter
public enum AccountStatus {
    ACTIVE("Hoạt động"),
    LOCKED("Đã khóa");

    private final String dbValue;

    AccountStatus(String dbValue) {
        this.dbValue = dbValue;
    }

    public static AccountStatus fromDbValue(String value) {
        return Arrays.stream(values())
                .filter(s -> s.dbValue.equals(value))
                .findFirst()
                .orElseThrow(() -> new IllegalArgumentException("Trạng thái tài khoản không hợp lệ: " + value));
    }
}
