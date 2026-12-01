package com.bookstore.modules.order.service;

import com.bookstore.common.util.MoneyUtils;
import com.bookstore.modules.order.entity.Order;
import com.bookstore.modules.order.entity.OrderItem;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.util.List;

/**
 * BR-15: TamTinh = Σ(SoLuong × DonGiaBan); ChietKhau = TamTinh × %KM / 100; TongTien = TamTinh − ChietKhau.
 * Dùng chung cho đơn hàng và hóa đơn để hai nơi luôn ra cùng một con số.
 */
@Service
public class OrderPricingService {

    public record PriceSummary(BigDecimal tamTinh, BigDecimal chietKhau, BigDecimal tongTien) {
    }

    public PriceSummary calculate(Order order) {
        BigDecimal percent = order.getPhanTramGiam();
        if (percent != null && percent.compareTo(BigDecimal.ZERO) <= 0) {
            percent = null;
        }
        return calculate(order.getItems(), percent);
    }

    public PriceSummary calculate(List<OrderItem> items, BigDecimal discountPercent) {
        BigDecimal tamTinh = items.stream()
                .map(OrderItem::getThanhTien)
                .reduce(BigDecimal.ZERO, BigDecimal::add);
        BigDecimal chietKhau = discountPercent == null
                ? BigDecimal.ZERO
                : MoneyUtils.percentOf(tamTinh, discountPercent);
        tamTinh = MoneyUtils.round(tamTinh);
        return new PriceSummary(tamTinh, chietKhau, tamTinh.subtract(chietKhau));
    }
}
