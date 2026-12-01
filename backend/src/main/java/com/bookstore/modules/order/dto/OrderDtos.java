package com.bookstore.modules.order.dto;

import com.bookstore.common.enums.OrderStatus;
import com.bookstore.common.enums.PaymentMethod;
import com.bookstore.common.enums.PaymentStatus;
import com.bookstore.modules.profile.dto.ProfileDtos.AddressRequest;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

public final class OrderDtos {

    private OrderDtos() {
    }

    public record OrderItemRequest(
            @NotBlank(message = "Thiếu mã sách") String maSach,
            @NotNull(message = "Thiếu số lượng")
            @Min(value = 1, message = "Số lượng phải lớn hơn 0")
            @Max(value = 1000, message = "Số lượng mỗi sách tối đa 1000")
            Integer soLuong
    ) {
    }

    /**
     * Địa chỉ giao: gửi maDC (chọn từ sổ địa chỉ) HOẶC giaoHang (nhập địa chỉ mới).
     * luuDiaChi = true thì địa chỉ mới được lưu vào sổ địa chỉ.
     */
    public record CreateOrderRequest(
            @NotEmpty(message = "Giỏ hàng đang trống") @Valid List<OrderItemRequest> items,
            String maKM,
            String maDC,
            @Valid AddressRequest giaoHang,
            Boolean luuDiaChi,
            @Size(max = 255, message = "Ghi chú tối đa 255 ký tự") String ghiChu,
            @NotNull(message = "Vui lòng chọn phương thức thanh toán") PaymentMethod phuongThucTT
    ) {
    }

    /** Lý do hủy đơn / giao thất bại – bắt buộc, lưu vào DON_HANG.LyDoHuy và ghi vào nhật ký. */
    public record CancelReasonRequest(
            @NotBlank(message = "Vui lòng nhập lý do")
            @Size(max = 200, message = "Lý do tối đa 200 ký tự") String lyDo
    ) {
    }

    /** maTK != null: chỉ lấy đơn của người mua đó. */
    public record OrderFilter(String maTK, OrderStatus trangThai, String keyword, LocalDate from, LocalDate to,
                              Boolean chuaCoHoaDon, PaymentMethod phuongThucTT, PaymentStatus trangThaiTT) {

        public static OrderFilter ofCustomer(String maTK, OrderStatus trangThai) {
            return new OrderFilter(maTK, trangThai, null, null, null, null, null, null);
        }
    }

    public record PromotionInfo(String maKM, BigDecimal phanTramGiam) {
    }

    public record DeliveryInfo(String tenNguoiNhan, String soDienThoai, String diaChi) {
    }

    public record OrderItemDto(String maSach, String tenSach, Integer soLuong, BigDecimal donGiaBan,
                               BigDecimal thanhTien, Integer soLuongTon, String anhBia) {
    }

    public record OrderSummaryDto(String maDon, String maTK, String tenDangNhap, LocalDateTime ngayDat,
                                  OrderStatus trangThai, int soDauSach, int tongSoLuong, BigDecimal tongTien,
                                  String maHoaDon, PaymentMethod phuongThucTT, PaymentStatus trangThaiTT,
                                  String lyDoHuy) {
    }

    public record OrderDetailDto(String maDon, String maTK, String tenDangNhap, LocalDateTime ngayDat,
                                 OrderStatus trangThai, PromotionInfo khuyenMai, List<OrderItemDto> items,
                                 BigDecimal tamTinh, BigDecimal chietKhau, BigDecimal tongTien, String maHoaDon,
                                 DeliveryInfo giaoHang, String ghiChu, PaymentMethod phuongThucTT,
                                 PaymentStatus trangThaiTT, String lyDoHuy) {
    }

    /** Chi tiết sách thiếu hàng – trả trong details của lỗi OUT_OF_STOCK. */
    public record StockShortage(String maSach, String tenSach, int ton, int dat) {
    }
}
