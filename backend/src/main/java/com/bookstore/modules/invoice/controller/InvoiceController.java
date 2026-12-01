package com.bookstore.modules.invoice.controller;

import com.bookstore.common.response.ApiResponse;
import com.bookstore.common.response.PageResponse;
import com.bookstore.modules.invoice.dto.InvoiceDtos.CreateInvoiceRequest;
import com.bookstore.modules.invoice.dto.InvoiceDtos.InvoiceDetailDto;
import com.bookstore.modules.invoice.dto.InvoiceDtos.InvoiceDto;
import com.bookstore.modules.invoice.dto.InvoiceDtos.InvoicePreviewDto;
import com.bookstore.modules.invoice.service.InvoiceService;
import com.bookstore.security.CurrentUser;
import com.bookstore.security.UserPrincipal;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.data.web.PageableDefault;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import java.time.LocalDate;

@RestController
@RequestMapping("/api/staff/invoices")
@RequiredArgsConstructor
public class InvoiceController {

    private final InvoiceService invoiceService;

    @GetMapping("/preview")
    public ApiResponse<InvoicePreviewDto> preview(@RequestParam String maDon) {
        return ApiResponse.ok(invoiceService.preview(maDon));
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public ApiResponse<InvoiceDetailDto> create(@CurrentUser UserPrincipal me,
                                                @Valid @RequestBody CreateInvoiceRequest request) {
        return ApiResponse.ok(invoiceService.create(me.getMaTK(), request), "Đã lập hóa đơn");
    }

    @GetMapping
    public ApiResponse<PageResponse<InvoiceDto>> search(
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate from,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate to,
            @RequestParam(required = false) String keyword,
            @PageableDefault(size = 10, sort = "ngayLap", direction = Sort.Direction.DESC) Pageable pageable) {
        return ApiResponse.ok(invoiceService.search(from, to, keyword, pageable));
    }

    @GetMapping("/{maHoaDon}")
    public ApiResponse<InvoiceDetailDto> get(@PathVariable String maHoaDon) {
        return ApiResponse.ok(invoiceService.get(maHoaDon));
    }
}
