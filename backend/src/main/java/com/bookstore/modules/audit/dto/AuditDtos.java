package com.bookstore.modules.audit.dto;

import com.bookstore.common.enums.AuditAction;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

public final class AuditDtos {

    private AuditDtos() {
    }

    public record AuditLogDto(Long maLog, String maTK, String tenDangNhap, AuditAction hanhDong, String doiTuong,
                              String maDoiTuong, String noiDung, String diaChiIP, LocalDateTime thoiGian) {
    }

    /** Số liệu trang Tổng quan của Admin. */
    public record AdminOverviewDto(long tongTaiKhoan, Map<String, Long> theoVaiTro, long taiKhoanBiKhoa,
                                   long hoatDongHomNay, long dangNhapThatBaiHomNay,
                                   List<AuditLogDto> hoatDongGanDay) {
    }
}
