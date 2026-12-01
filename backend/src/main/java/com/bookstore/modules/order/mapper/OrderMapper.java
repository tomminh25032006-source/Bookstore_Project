package com.bookstore.modules.order.mapper;

import com.bookstore.modules.order.dto.OrderDtos.DeliveryInfo;
import com.bookstore.modules.order.dto.OrderDtos.OrderDetailDto;
import com.bookstore.modules.order.dto.OrderDtos.OrderItemDto;
import com.bookstore.modules.order.dto.OrderDtos.OrderSummaryDto;
import com.bookstore.modules.order.dto.OrderDtos.PromotionInfo;
import com.bookstore.modules.order.entity.Order;
import com.bookstore.modules.order.entity.OrderItem;
import com.bookstore.modules.order.service.OrderPricingService.PriceSummary;

import java.util.Comparator;

public final class OrderMapper {

    private OrderMapper() {
    }

    public static OrderItemDto toItemDto(OrderItem item) {
        return new OrderItemDto(item.getBook().getMaSach(), item.getBook().getTenSach(), item.getSoLuong(),
                item.getDonGiaBan(), item.getThanhTien(), item.getBook().getSoLuongTon(), item.getBook().getAnhBia());
    }

    public static OrderDetailDto toDetail(Order order, PriceSummary price, String maHoaDon) {
        PromotionInfo promotion = order.getKhuyenMai() == null ? null
                : new PromotionInfo(order.getKhuyenMai().getMaKM(), order.getPhanTramGiam());
        // Đơn tạo trước khi có chức năng giao hàng có thể chưa có địa chỉ
        DeliveryInfo delivery = order.getDiaChiGiao() == null ? null
                : new DeliveryInfo(order.getTenNguoiNhan(), order.getSdtNguoiNhan(), order.getDiaChiGiao());
        return new OrderDetailDto(
                order.getMaDon(),
                order.getUser().getMaTK(),
                order.getUser().getTenDangNhap(),
                order.getNgayDat(),
                order.getTrangThai(),
                promotion,
                order.getItems().stream()
                        .sorted(Comparator.comparing(i -> i.getId().getMaSach()))
                        .map(OrderMapper::toItemDto)
                        .toList(),
                price.tamTinh(),
                price.chietKhau(),
                price.tongTien(),
                maHoaDon,
                delivery,
                order.getGhiChu(),
                order.getPhuongThucTT(),
                order.getTrangThaiTT(),
                order.getLyDoHuy());
    }

    public static OrderSummaryDto toSummary(Order order, PriceSummary price, String maHoaDon) {
        return new OrderSummaryDto(
                order.getMaDon(),
                order.getUser().getMaTK(),
                order.getUser().getTenDangNhap(),
                order.getNgayDat(),
                order.getTrangThai(),
                order.getItems().size(),
                order.getItems().stream().mapToInt(OrderItem::getSoLuong).sum(),
                price.tongTien(),
                maHoaDon,
                order.getPhuongThucTT(),
                order.getTrangThaiTT(),
                order.getLyDoHuy());
    }
}
