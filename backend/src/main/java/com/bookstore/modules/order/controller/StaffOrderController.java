package com.bookstore.modules.order.controller;

import com.bookstore.common.enums.OrderStatus;
import com.bookstore.common.enums.PaymentMethod;
import com.bookstore.common.enums.PaymentStatus;
import com.bookstore.common.response.ApiResponse;
import com.bookstore.common.response.PageResponse;
import com.bookstore.modules.order.dto.OrderDtos.CancelReasonRequest;
import com.bookstore.modules.order.dto.OrderDtos.OrderDetailDto;
import com.bookstore.modules.order.dto.OrderDtos.OrderFilter;
import com.bookstore.modules.order.dto.OrderDtos.OrderSummaryDto;
import com.bookstore.modules.order.service.OrderService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.data.web.PageableDefault;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.time.LocalDate;

@RestController
@RequestMapping("/api/staff/orders")
@RequiredArgsConstructor
public class StaffOrderController {

    private final OrderService orderService;

    @GetMapping
    public ApiResponse<PageResponse<OrderSummaryDto>> search(
            @RequestParam(required = false) OrderStatus trangThai,
            @RequestParam(required = false) String keyword,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate from,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate to,
            @RequestParam(required = false) Boolean chuaCoHoaDon,
            @RequestParam(required = false) PaymentMethod phuongThucTT,
            @RequestParam(required = false) PaymentStatus trangThaiTT,
            @PageableDefault(size = 10, sort = "ngayDat", direction = Sort.Direction.DESC) Pageable pageable) {
        OrderFilter filter = new OrderFilter(null, trangThai, keyword, from, to, chuaCoHoaDon, phuongThucTT,
                trangThaiTT);
        return ApiResponse.ok(orderService.search(filter, pageable));
    }

    @GetMapping("/{maDon}")
    public ApiResponse<OrderDetailDto> get(@PathVariable String maDon) {
        return ApiResponse.ok(orderService.get(maDon));
    }

    @PatchMapping("/{maDon}/approve")
    public ApiResponse<OrderDetailDto> approve(@PathVariable String maDon) {
        return ApiResponse.ok(orderService.approve(maDon), "Đơn hàng đã được duyệt");
    }

    @PatchMapping("/{maDon}/cancel")
    public ApiResponse<OrderDetailDto> cancel(@PathVariable String maDon,
                                              @Valid @RequestBody CancelReasonRequest request) {
        return ApiResponse.ok(orderService.cancel(maDon, request.lyDo()), "Đơn hàng đã bị hủy");
    }

    @PatchMapping("/{maDon}/ship")
    public ApiResponse<OrderDetailDto> ship(@PathVariable String maDon) {
        return ApiResponse.ok(orderService.ship(maDon), "Đã bàn giao vận chuyển");
    }

    @PatchMapping("/{maDon}/delivery-failed")
    public ApiResponse<OrderDetailDto> deliveryFailed(@PathVariable String maDon,
                                                      @Valid @RequestBody CancelReasonRequest request) {
        return ApiResponse.ok(orderService.deliveryFailed(maDon, request.lyDo()),
                "Đã ghi nhận giao thất bại, sách đã được hoàn về kho");
    }

    @PatchMapping("/{maDon}/confirm-payment")
    public ApiResponse<OrderDetailDto> confirmPayment(@PathVariable String maDon) {
        return ApiResponse.ok(orderService.confirmPayment(maDon), "Đã xác nhận nhận tiền chuyển khoản");
    }

    @PatchMapping("/{maDon}/confirm-refund")
    public ApiResponse<OrderDetailDto> confirmRefund(@PathVariable String maDon) {
        return ApiResponse.ok(orderService.confirmRefund(maDon), "Đã xác nhận hoàn tiền cho khách hàng");
    }
}
