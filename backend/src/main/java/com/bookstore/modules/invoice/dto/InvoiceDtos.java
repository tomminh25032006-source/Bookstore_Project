package com.bookstore.modules.invoice.dto;

import com.bookstore.common.enums.PaymentMethod;
import com.bookstore.common.enums.PaymentStatus;
import com.bookstore.modules.order.dto.OrderDtos.OrderDetailDto;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Digits;
import jakarta.validation.constraints.NotBlank;

import java.math.BigDecimal;
import java.time.LocalDateTime;

public final class InvoiceDtos {

    private InvoiceDtos() {
    }

    /** tienKhachDua bắt buộc với đơn COD; đơn chuyển khoản bỏ qua (hệ thống tự ghi = tổng tiền). */
    public record CreateInvoiceRequest(
            @NotBlank(message = "Thiếu mã đơn hàng") String maDon,

            @DecimalMin(value = "0", message = "Tiền khách đưa không được âm")
            @Digits(integer = 18, fraction = 0, message = "Tiền khách đưa phải là số nguyên (VNĐ)")
            BigDecimal tienKhachDua
    ) {
    }

    public record InvoicePreviewDto(String maDon, BigDecimal tamTinh, BigDecimal chietKhau, BigDecimal tongTien,
                                    String maKM, BigDecimal phanTramGiam, PaymentMethod phuongThucTT,
                                    PaymentStatus trangThaiTT) {
    }

    public record InvoiceDto(String maHoaDon, String maDon, String tenDangNhap, BigDecimal tongTien,
                             BigDecimal tienKhachDua, BigDecimal tienThoi, LocalDateTime ngayLap,
                             PaymentMethod phuongThucTT) {
    }

    /** Đủ thông tin để in hóa đơn. */
    public record InvoiceDetailDto(String maHoaDon, LocalDateTime ngayLap, BigDecimal tongTien,
                                   BigDecimal tienKhachDua, BigDecimal tienThoi, OrderDetailDto order) {
    }
}
