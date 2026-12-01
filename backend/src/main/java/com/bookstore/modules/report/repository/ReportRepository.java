package com.bookstore.modules.report.repository;

import com.bookstore.common.enums.OrderStatus;
import com.bookstore.modules.report.dto.ReportDtos.RevenuePointDto;
import com.bookstore.modules.report.dto.ReportDtos.TopBookDto;
import lombok.RequiredArgsConstructor;
import org.springframework.jdbc.core.namedparam.MapSqlParameterSource;
import org.springframework.jdbc.core.namedparam.NamedParameterJdbcTemplate;
import org.springframework.stereotype.Repository;

import java.math.BigDecimal;
import java.sql.Timestamp;
import java.time.LocalDateTime;
import java.util.EnumMap;
import java.util.List;
import java.util.Map;

/**
 * Truy vấn thống kê bằng SQL thuần (khớp mục 7.5 của báo cáo).
 * Mọi khoảng thời gian dùng dạng nửa mở [from, toExclusive).
 */
@Repository
@RequiredArgsConstructor
public class ReportRepository {

    private final NamedParameterJdbcTemplate jdbc;

    public BigDecimal[] revenueTotal(LocalDateTime from, LocalDateTime toExclusive) {
        return jdbc.queryForObject("""
                        SELECT COALESCE(SUM(TongTien), 0) AS DoanhThu, COUNT(*) AS SoHoaDon
                        FROM HOA_DON
                        WHERE NgayLap >= :from AND NgayLap < :to
                        """,
                range(from, toExclusive),
                (rs, i) -> new BigDecimal[]{rs.getBigDecimal("DoanhThu"), rs.getBigDecimal("SoHoaDon")});
    }

    public Map<OrderStatus, Long> countOrdersByStatus(LocalDateTime from, LocalDateTime toExclusive) {
        Map<OrderStatus, Long> result = new EnumMap<>(OrderStatus.class);
        for (OrderStatus status : OrderStatus.values()) {
            result.put(status, 0L);
        }
        jdbc.query("""
                        SELECT TrangThai, COUNT(*) AS SoDon
                        FROM DON_HANG
                        WHERE NgayDat >= :from AND NgayDat < :to
                        GROUP BY TrangThai
                        """,
                range(from, toExclusive),
                rs -> {
                    result.put(OrderStatus.fromDbValue(rs.getString("TrangThai")), rs.getLong("SoDon"));
                });
        return result;
    }

    public List<RevenuePointDto> revenueByDay(LocalDateTime from, LocalDateTime toExclusive) {
        return jdbc.query("""
                        SELECT CONVERT(CHAR(10), NgayLap, 23) AS Ky, SUM(TongTien) AS DoanhThu, COUNT(*) AS SoHoaDon
                        FROM HOA_DON
                        WHERE NgayLap >= :from AND NgayLap < :to
                        GROUP BY CONVERT(CHAR(10), NgayLap, 23)
                        ORDER BY Ky
                        """,
                range(from, toExclusive),
                (rs, i) -> new RevenuePointDto(rs.getString("Ky"), rs.getBigDecimal("DoanhThu"), rs.getLong("SoHoaDon")));
    }

    public List<RevenuePointDto> revenueByMonth(LocalDateTime from, LocalDateTime toExclusive) {
        return jdbc.query("""
                        SELECT CONVERT(CHAR(7), NgayLap, 126) AS Ky, SUM(TongTien) AS DoanhThu, COUNT(*) AS SoHoaDon
                        FROM HOA_DON
                        WHERE NgayLap >= :from AND NgayLap < :to
                        GROUP BY CONVERT(CHAR(7), NgayLap, 126)
                        ORDER BY Ky
                        """,
                range(from, toExclusive),
                (rs, i) -> new RevenuePointDto(rs.getString("Ky"), rs.getBigDecimal("DoanhThu"), rs.getLong("SoHoaDon")));
    }

    /** Sách bán chạy tính trên các đơn đã lập hóa đơn trong khoảng thời gian chọn (đồng bộ với doanh thu). */
    public List<TopBookDto> topBooks(LocalDateTime from, LocalDateTime toExclusive, int limit) {
        MapSqlParameterSource params = range(from, toExclusive)
                .addValue("limit", limit);
        return jdbc.query("""
                        SELECT TOP (:limit) s.MaSach, s.TenSach,
                               SUM(ct.SoLuong) AS DaBan,
                               SUM(ct.SoLuong * ct.DonGiaBan) AS DoanhThu
                        FROM CHI_TIET_DON_HANG ct
                        JOIN DON_HANG dh ON dh.MaDon = ct.MaDon
                        JOIN HOA_DON hd ON hd.MaDon = dh.MaDon
                        JOIN SACH s ON s.MaSach = ct.MaSach
                        WHERE hd.NgayLap >= :from AND hd.NgayLap < :to
                        GROUP BY s.MaSach, s.TenSach
                        ORDER BY DaBan DESC, s.MaSach
                        """,
                params,
                (rs, i) -> new TopBookDto(rs.getString("MaSach"), rs.getString("TenSach"),
                        rs.getLong("DaBan"), rs.getBigDecimal("DoanhThu")));
    }

    private MapSqlParameterSource range(LocalDateTime from, LocalDateTime toExclusive) {
        return new MapSqlParameterSource()
                .addValue("from", Timestamp.valueOf(from))
                .addValue("to", Timestamp.valueOf(toExclusive));
    }
}
