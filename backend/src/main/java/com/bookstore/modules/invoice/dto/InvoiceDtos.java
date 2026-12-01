package com.bookstore.modules.invoice.dto;

import com.bookstore.common.enums.PaymentMethod;
import com.bookstore.common.enums.PaymentStatus;
import com.bookstore.modules.order.dto.OrderDtos.OrderDetailDto;
import jakarta.validation.constraints.NotBlank;

import java.math.BigDecimal;
import java.time.LocalDateTime;

public final class InvoiceDtos {

    private InvoiceDtos() {
    }

    public record CreateInvoiceRequest(
            @NotBlank(message = "Thiếu mã đơn hàng") String maDon
    ) {
    }

    public record InvoicePreviewDto(String maDon, BigDecimal tamTinh, BigDecimal chietKhau, BigDecimal tongTien,
                                    String maKM, BigDecimal phanTramGiam, PaymentMethod phuongThucTT,
                                    PaymentStatus trangThaiTT) {
    }

    public record InvoiceDto(String maHoaDon, String maDon, String tenDangNhap, String nguoiLap,
                             BigDecimal tongTien, LocalDateTime ngayLap, PaymentMethod phuongThucTT) {
    }

    /** Đủ thông tin để xem và in hóa đơn bán hàng. */
    public record InvoiceDetailDto(String maHoaDon, LocalDateTime ngayLap, String nguoiLap,
                                   BigDecimal tongTien, OrderDetailDto order) {
    }
}
