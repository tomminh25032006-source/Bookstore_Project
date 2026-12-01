package com.bookstore.modules.order.controller;

import com.bookstore.common.enums.OrderStatus;
import com.bookstore.common.response.ApiResponse;
import com.bookstore.common.response.PageResponse;
import com.bookstore.modules.invoice.dto.InvoiceDtos.InvoiceDetailDto;
import com.bookstore.modules.invoice.service.InvoiceService;
import com.bookstore.modules.order.dto.OrderDtos.CancelReasonRequest;
import com.bookstore.modules.order.dto.OrderDtos.CreateOrderRequest;
import com.bookstore.modules.order.dto.OrderDtos.OrderDetailDto;
import com.bookstore.modules.order.dto.OrderDtos.OrderSummaryDto;
import com.bookstore.modules.order.service.OrderService;
import com.bookstore.security.CurrentUser;
import com.bookstore.security.UserPrincipal;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.data.web.PageableDefault;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

/** API dành cho Người mua hàng – chỉ thao tác trên đơn của chính mình. */
@RestController
@RequestMapping("/api/orders")
@RequiredArgsConstructor
public class CustomerOrderController {

    private final OrderService orderService;
    private final InvoiceService invoiceService;

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public ApiResponse<OrderDetailDto> create(@CurrentUser UserPrincipal me,
                                              @Valid @RequestBody CreateOrderRequest request) {
        return ApiResponse.ok(orderService.create(me.getMaTK(), request),
                "Đặt hàng thành công, đơn hàng đang chờ nhà sách duyệt");
    }

    @GetMapping("/my")
    public ApiResponse<PageResponse<OrderSummaryDto>> listMine(
            @CurrentUser UserPrincipal me,
            @RequestParam(required = false) OrderStatus trangThai,
            @PageableDefault(size = 10, sort = "ngayDat", direction = Sort.Direction.DESC) Pageable pageable) {
        return ApiResponse.ok(orderService.listMine(me.getMaTK(), trangThai, pageable));
    }

    @GetMapping("/my/{maDon}")
    public ApiResponse<OrderDetailDto> getMine(@CurrentUser UserPrincipal me, @PathVariable String maDon) {
        return ApiResponse.ok(orderService.getMine(me.getMaTK(), maDon));
    }

    @GetMapping("/my/{maDon}/invoice")
    public ApiResponse<InvoiceDetailDto> getMyInvoice(@CurrentUser UserPrincipal me, @PathVariable String maDon) {
        return ApiResponse.ok(invoiceService.getMine(me.getMaTK(), maDon));
    }

    @PatchMapping("/my/{maDon}/cancel")
    public ApiResponse<OrderDetailDto> cancelMine(@CurrentUser UserPrincipal me, @PathVariable String maDon,
                                                  @Valid @RequestBody CancelReasonRequest request) {
        return ApiResponse.ok(orderService.cancelMine(me.getMaTK(), maDon, request.lyDo()), "Đã hủy đơn hàng");
    }
}
