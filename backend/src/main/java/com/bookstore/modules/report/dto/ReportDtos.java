package com.bookstore.modules.report.dto;

import java.math.BigDecimal;
import java.time.LocalDate;

public final class ReportDtos {

    private ReportDtos() {
    }

    public record SummaryDto(LocalDate from, LocalDate to, BigDecimal doanhThu, long soHoaDon,
                             long donChoDuyet, long donDaDuyet, long donDangGiao, long donHoanThanh,
                             long donDaHuy) {
    }

    /** ky: "yyyy-MM-dd" khi nhóm theo ngày, "yyyy-MM" khi nhóm theo tháng. */
    public record RevenuePointDto(String ky, BigDecimal doanhThu, long soHoaDon) {
    }

    /** doanhThu: Σ(SoLuong × DonGiaBan), chưa trừ khuyến mãi. */
    public record TopBookDto(String maSach, String tenSach, long daBan, BigDecimal doanhThu) {
    }
}
