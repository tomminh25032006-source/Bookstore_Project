package com.bookstore.common.util;

import lombok.RequiredArgsConstructor;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Component;

/** Sinh mã dạng TK005, DH005, HD003 từ SEQUENCE của SQL Server (database/scripts/03_create_sequences.sql). */
@Component
@RequiredArgsConstructor
public class IdGenerator {

    private final JdbcTemplate jdbcTemplate;

    public String nextUserId() {
        return next("seq_TaiKhoan", "TK");
    }

    public String nextOrderId() {
        return next("seq_DonHang", "DH");
    }

    public String nextInvoiceId() {
        return next("seq_HoaDon", "HD");
    }

    public String nextAddressId() {
        return next("seq_DiaChi", "DC");
    }

    private String next(String sequence, String prefix) {
        Long value = jdbcTemplate.queryForObject("SELECT NEXT VALUE FOR " + sequence, Long.class);
        return prefix + String.format("%03d", value);
    }
}
