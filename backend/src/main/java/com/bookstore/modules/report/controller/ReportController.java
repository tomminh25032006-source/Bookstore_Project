package com.bookstore.modules.report.controller;

import com.bookstore.common.enums.ReportGroupBy;
import com.bookstore.common.response.ApiResponse;
import com.bookstore.modules.book.dto.BookDtos.BookDto;
import com.bookstore.modules.report.dto.ReportDtos.RevenuePointDto;
import com.bookstore.modules.report.dto.ReportDtos.SummaryDto;
import com.bookstore.modules.report.dto.ReportDtos.TopBookDto;
import com.bookstore.modules.report.service.ReportService;
import lombok.RequiredArgsConstructor;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.time.LocalDate;
import java.util.List;

/** Mặc định xem từ đầu tháng hiện tại đến hôm nay. */
@RestController
@RequestMapping("/api/staff/reports")
@RequiredArgsConstructor
public class ReportController {

    private final ReportService reportService;

    @GetMapping("/summary")
    public ApiResponse<SummaryDto> summary(
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate from,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate to) {
        return ApiResponse.ok(reportService.summary(fromOrDefault(from), toOrDefault(to)));
    }

    @GetMapping("/revenue")
    public ApiResponse<List<RevenuePointDto>> revenue(
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate from,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate to,
            @RequestParam(defaultValue = "DAY") ReportGroupBy groupBy) {
        return ApiResponse.ok(reportService.revenue(fromOrDefault(from), toOrDefault(to), groupBy));
    }

    @GetMapping("/top-books")
    public ApiResponse<List<TopBookDto>> topBooks(
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate from,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate to,
            @RequestParam(defaultValue = "5") int limit) {
        return ApiResponse.ok(reportService.topBooks(fromOrDefault(from), toOrDefault(to), limit));
    }

    @GetMapping("/low-stock")
    public ApiResponse<List<BookDto>> lowStock(@RequestParam(defaultValue = "5") int threshold) {
        return ApiResponse.ok(reportService.lowStock(threshold));
    }

    private LocalDate fromOrDefault(LocalDate from) {
        return from != null ? from : LocalDate.now().withDayOfMonth(1);
    }

    private LocalDate toOrDefault(LocalDate to) {
        return to != null ? to : LocalDate.now();
    }
}
