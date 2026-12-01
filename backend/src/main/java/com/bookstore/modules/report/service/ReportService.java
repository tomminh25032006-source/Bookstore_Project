package com.bookstore.modules.report.service;

import com.bookstore.common.enums.OrderStatus;
import com.bookstore.common.enums.ReportGroupBy;
import com.bookstore.common.exception.BusinessException;
import com.bookstore.common.exception.ErrorCode;
import com.bookstore.modules.book.dto.BookDtos.BookDto;
import com.bookstore.modules.book.service.BookService;
import com.bookstore.modules.report.dto.ReportDtos.RevenuePointDto;
import com.bookstore.modules.report.dto.ReportDtos.SummaryDto;
import com.bookstore.modules.report.dto.ReportDtos.TopBookDto;
import com.bookstore.modules.report.repository.ReportRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.YearMonth;
import java.time.temporal.ChronoUnit;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.function.Function;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class ReportService {

    /** Chỉ điền các ngày không có doanh thu khi khoảng xem đủ nhỏ để vẽ biểu đồ. */
    private static final long MAX_FILLED_DAYS = 366;

    private final ReportRepository reportRepository;
    private final BookService bookService;

    @Transactional(readOnly = true)
    public SummaryDto summary(LocalDate from, LocalDate to) {
        validateRange(from, to);
        BigDecimal[] revenue = reportRepository.revenueTotal(from.atStartOfDay(), to.plusDays(1).atStartOfDay());
        Map<OrderStatus, Long> counts = reportRepository.countOrdersByStatus(
                from.atStartOfDay(), to.plusDays(1).atStartOfDay());
        return new SummaryDto(from, to, revenue[0], revenue[1].longValue(),
                counts.get(OrderStatus.PENDING), counts.get(OrderStatus.APPROVED), counts.get(OrderStatus.SHIPPING),
                counts.get(OrderStatus.COMPLETED), counts.get(OrderStatus.CANCELLED));
    }

    @Transactional(readOnly = true)
    public List<RevenuePointDto> revenue(LocalDate from, LocalDate to, ReportGroupBy groupBy) {
        validateRange(from, to);
        if (groupBy == ReportGroupBy.MONTH) {
            LocalDate firstDay = from.withDayOfMonth(1);
            LocalDate lastDay = YearMonth.from(to).atEndOfMonth();
            List<RevenuePointDto> data = reportRepository.revenueByMonth(
                    firstDay.atStartOfDay(), lastDay.plusDays(1).atStartOfDay());
            return fillMonths(data, YearMonth.from(from), YearMonth.from(to));
        }
        List<RevenuePointDto> data = reportRepository.revenueByDay(from.atStartOfDay(), to.plusDays(1).atStartOfDay());
        return ChronoUnit.DAYS.between(from, to) < MAX_FILLED_DAYS ? fillDays(data, from, to) : data;
    }

    @Transactional(readOnly = true)
    public List<TopBookDto> topBooks(LocalDate from, LocalDate to, int limit) {
        validateRange(from, to);
        int safeLimit = Math.max(1, Math.min(limit, 50));
        return reportRepository.topBooks(from.atStartOfDay(), to.plusDays(1).atStartOfDay(), safeLimit);
    }

    public List<BookDto> lowStock(int threshold) {
        return bookService.lowStock(Math.max(0, threshold));
    }

    private void validateRange(LocalDate from, LocalDate to) {
        if (from.isAfter(to)) {
            throw new BusinessException(ErrorCode.VALIDATION_ERROR, "Ngày bắt đầu phải trước hoặc bằng ngày kết thúc");
        }
    }

    private List<RevenuePointDto> fillDays(List<RevenuePointDto> data, LocalDate from, LocalDate to) {
        Map<String, RevenuePointDto> byKey = index(data);
        List<RevenuePointDto> result = new ArrayList<>();
        for (LocalDate d = from; !d.isAfter(to); d = d.plusDays(1)) {
            String key = d.toString();
            result.add(byKey.getOrDefault(key, new RevenuePointDto(key, BigDecimal.ZERO, 0)));
        }
        return result;
    }

    private List<RevenuePointDto> fillMonths(List<RevenuePointDto> data, YearMonth from, YearMonth to) {
        Map<String, RevenuePointDto> byKey = index(data);
        List<RevenuePointDto> result = new ArrayList<>();
        for (YearMonth m = from; !m.isAfter(to); m = m.plusMonths(1)) {
            String key = m.toString();
            result.add(byKey.getOrDefault(key, new RevenuePointDto(key, BigDecimal.ZERO, 0)));
        }
        return result;
    }

    private Map<String, RevenuePointDto> index(List<RevenuePointDto> data) {
        return data.stream().collect(Collectors.toMap(RevenuePointDto::ky, Function.identity()));
    }
}
