package com.bookstore.modules.order;

import com.bookstore.common.enums.OrderStatus;
import com.bookstore.modules.order.entity.OrderItem;
import com.bookstore.modules.order.service.OrderPricingService;
import com.bookstore.modules.order.service.OrderPricingService.PriceSummary;
import org.junit.jupiter.api.Test;

import java.math.BigDecimal;
import java.util.List;

import static org.assertj.core.api.Assertions.assertThat;

class OrderPricingServiceTest {

    private final OrderPricingService pricing = new OrderPricingService();

    @Test
    void dh001_khongKhuyenMai_tong217000() {
        PriceSummary price = pricing.calculate(TestData.dh001(OrderStatus.APPROVED));

        assertThat(price.tamTinh()).isEqualByComparingTo("217000");
        assertThat(price.chietKhau()).isEqualByComparingTo("0");
        assertThat(price.tongTien()).isEqualByComparingTo("217000");
    }

    @Test
    void dh002_khuyenMai10PhanTram_tong241200() {
        PriceSummary price = pricing.calculate(TestData.dh002(OrderStatus.APPROVED));

        assertThat(price.tamTinh()).isEqualByComparingTo("268000");
        assertThat(price.chietKhau()).isEqualByComparingTo("26800");
        assertThat(price.tongTien()).isEqualByComparingTo("241200");
    }

    @Test
    void chietKhauLe_duocLamTronVeDong() {
        List<OrderItem> items = List.of(new OrderItem(TestData.book("S100", "Sách", 33333, 10), 1));

        PriceSummary price = pricing.calculate(items, new BigDecimal("12.5"));

        // 33333 × 12.5% = 4166.625 -> 4167
        assertThat(price.chietKhau()).isEqualByComparingTo("4167");
        assertThat(price.tongTien()).isEqualByComparingTo("29166");
    }

    @Test
    void suaPhanTramMaKhuyenMai_khongLamDoiTienDonCu() {
        var order = TestData.dh002(OrderStatus.APPROVED);
        order.getKhuyenMai().setPhanTramGiam(BigDecimal.valueOf(50));

        PriceSummary price = pricing.calculate(order);

        assertThat(price.chietKhau()).isEqualByComparingTo("26800");
        assertThat(price.tongTien()).isEqualByComparingTo("241200");
    }
}
