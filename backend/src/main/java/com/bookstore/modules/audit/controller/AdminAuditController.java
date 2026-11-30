package com.bookstore.modules.audit.controller;

import com.bookstore.common.enums.AuditAction;
import com.bookstore.common.response.ApiResponse;
import com.bookstore.common.response.PageResponse;
import com.bookstore.modules.audit.dto.AuditDtos.AdminOverviewDto;
import com.bookstore.modules.audit.dto.AuditDtos.AuditLogDto;
import com.bookstore.modules.audit.service.AdminOverviewService;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.data.web.PageableDefault;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.time.LocalDate;

/** Chỉ Admin (xem SecurityConfig: /api/admin/**). Nhật ký chỉ có API đọc. */
@RestController
@RequestMapping("/api/admin")
@RequiredArgsConstructor
public class AdminAuditController {

    private final AdminOverviewService overviewService;

    @GetMapping("/overview")
    public ApiResponse<AdminOverviewDto> overview() {
        return ApiResponse.ok(overviewService.overview());
    }

    @GetMapping("/logs")
    public ApiResponse<PageResponse<AuditLogDto>> logs(
            @RequestParam(required = false) String keyword,
            @RequestParam(required = false) AuditAction hanhDong,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate from,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate to,
            @PageableDefault(size = 20, sort = {"thoiGian", "maLog"}, direction = Sort.Direction.DESC) Pageable pageable) {
        return ApiResponse.ok(overviewService.searchLogs(keyword, hanhDong, from, to, pageable));
    }
}
