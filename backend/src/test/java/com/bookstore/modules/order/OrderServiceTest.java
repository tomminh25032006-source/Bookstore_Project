package com.bookstore.modules.order;

import com.bookstore.common.enums.OrderStatus;
import com.bookstore.common.enums.PaymentMethod;
import com.bookstore.common.enums.PaymentStatus;
import com.bookstore.modules.audit.service.AuditLogService;
import com.bookstore.modules.profile.service.ProfileService;
import com.bookstore.common.exception.BusinessException;
import com.bookstore.common.exception.ErrorCode;
import com.bookstore.common.util.IdGenerator;
import com.bookstore.modules.book.repository.BookRepository;
import com.bookstore.modules.invoice.repository.InvoiceRepository;
import com.bookstore.modules.order.dto.OrderDtos.CreateOrderRequest;
import com.bookstore.modules.order.dto.OrderDtos.OrderItemRequest;
import com.bookstore.modules.order.dto.OrderDtos.StockShortage;
import com.bookstore.modules.order.entity.Order;
import com.bookstore.modules.order.repository.OrderRepository;
import com.bookstore.modules.order.service.OrderPricingService;
import com.bookstore.modules.order.service.OrderService;
import com.bookstore.modules.promotion.service.PromotionService;
import com.bookstore.modules.user.repository.UserRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.List;
import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class OrderServiceTest {

    @Mock
    private OrderRepository orderRepository;
    @Mock
    private BookRepository bookRepository;
    @Mock
    private UserRepository userRepository;
    @Mock
    private InvoiceRepository invoiceRepository;
    @Mock
    private PromotionService promotionService;
    @Mock
    private IdGenerator idGenerator;
    @Mock
    private ProfileService profileService;
    @Mock
    private AuditLogService auditLogService;

    private OrderService orderService;

    private static final String REASON = "Khách yêu cầu hủy";

    @BeforeEach
    void setUp() {
        orderService = new OrderService(orderRepository, bookRepository, userRepository, invoiceRepository,
                promotionService, profileService, new OrderPricingService(), idGenerator, auditLogService);
    }

    @Test
    void duyet_donChuyenKhoanChuaNhanTien_biChan() {
        Order order = TestData.dh001(OrderStatus.PENDING);
        order.setPhuongThucTT(PaymentMethod.BANK_TRANSFER);
        when(orderRepository.findWithDetailsByMaDon("DH001")).thenReturn(Optional.of(order));

        assertThatThrownBy(() -> orderService.approve("DH001"))
                .isInstanceOfSatisfying(BusinessException.class,
                        ex -> assertThat(ex.getErrorCode()).isEqualTo(ErrorCode.PAYMENT_REQUIRED));
        verify(orderRepository, never()).updateStatus(any(), any(), any());
    }

    @Test
    void xacNhanThanhToan_donCOD_biChan() {
        when(orderRepository.findWithDetailsByMaDon("DH001"))
                .thenReturn(Optional.of(TestData.dh001(OrderStatus.PENDING)));

        assertThatThrownBy(() -> orderService.confirmPayment("DH001"))
                .isInstanceOfSatisfying(BusinessException.class,
                        ex -> assertThat(ex.getErrorCode()).isEqualTo(ErrorCode.PAYMENT_CONFLICT));
    }

    @Test
    void nguoiMuaTuHuy_donChoDuyetDaChuyenKhoan_chuyenSangChoHoanTien() {
        Order paid = TestData.dh001(OrderStatus.PENDING);
        paid.setPhuongThucTT(PaymentMethod.BANK_TRANSFER);
        paid.setTrangThaiTT(PaymentStatus.PAID);
        Order cancelled = TestData.dh001(OrderStatus.CANCELLED);
        cancelled.setPhuongThucTT(PaymentMethod.BANK_TRANSFER);
        cancelled.setTrangThaiTT(PaymentStatus.PENDING_REFUND);
        when(orderRepository.findWithDetailsByMaDon("DH001")).thenReturn(Optional.of(paid), Optional.of(cancelled));
        when(orderRepository.cancelOrder("DH001", OrderStatus.PENDING, PaymentStatus.PAID,
                OrderStatus.CANCELLED, PaymentStatus.PENDING_REFUND, REASON)).thenReturn(1);

        var result = orderService.cancelMine("TK003", "DH001", REASON);

        assertThat(result.trangThai()).isEqualTo(OrderStatus.CANCELLED);
        assertThat(result.trangThaiTT()).isEqualTo(PaymentStatus.PENDING_REFUND);
    }

    @Test
    void nguoiMuaTuHuy_donChoDuyetChuaThanhToan_giuNguyenThanhToan() {
        when(orderRepository.findWithDetailsByMaDon("DH001"))
                .thenReturn(Optional.of(TestData.dh001(OrderStatus.PENDING)),
                        Optional.of(TestData.dh001(OrderStatus.CANCELLED)));
        when(orderRepository.cancelOrder("DH001", OrderStatus.PENDING, PaymentStatus.UNPAID,
                OrderStatus.CANCELLED, PaymentStatus.UNPAID, REASON)).thenReturn(1);

        var result = orderService.cancelMine("TK003", "DH001", REASON);

        assertThat(result.trangThai()).isEqualTo(OrderStatus.CANCELLED);
        assertThat(result.trangThaiTT()).isEqualTo(PaymentStatus.UNPAID);
    }

    @Test
    void datHang_khongCoDiaChi_baoLoi() {
        when(bookRepository.findAllById(any()))
                .thenReturn(List.of(TestData.book("S002", "Nhà Giả Kim", 79000, 40)));
        when(idGenerator.nextOrderId()).thenReturn("DH100");
        var request = new CreateOrderRequest(List.of(new OrderItemRequest("S002", 1)), null, null, null,
                null, null, PaymentMethod.COD);

        assertThatThrownBy(() -> orderService.create("TK003", request))
                .isInstanceOfSatisfying(BusinessException.class,
                        ex -> assertThat(ex.getErrorCode()).isEqualTo(ErrorCode.ADDRESS_REQUIRED));
        verify(orderRepository, never()).save(any());
    }

    @Test
    void duyet_duHang_chuyenSangDaDuyet() {
        Order pending = TestData.dh001(OrderStatus.PENDING);
        Order approved = TestData.dh001(OrderStatus.APPROVED);
        when(orderRepository.findWithDetailsByMaDon("DH001"))
                .thenReturn(Optional.of(pending), Optional.of(approved));
        when(orderRepository.updateStatus("DH001", OrderStatus.PENDING, OrderStatus.APPROVED)).thenReturn(1);

        var result = orderService.approve("DH001");

        assertThat(result.trangThai()).isEqualTo(OrderStatus.APPROVED);
        assertThat(result.tongTien()).isEqualByComparingTo("217000");
    }

    @Test
    void duyet_khongDuHang_baoOutOfStock_vaKhongUpdate() {
        when(orderRepository.findWithDetailsByMaDon("DH003"))
                .thenReturn(Optional.of(TestData.dh003(OrderStatus.PENDING)));

        assertThatThrownBy(() -> orderService.approve("DH003"))
                .isInstanceOfSatisfying(BusinessException.class, ex -> {
                    assertThat(ex.getErrorCode()).isEqualTo(ErrorCode.OUT_OF_STOCK);
                    assertThat(ex.getDetails()).isEqualTo(
                            List.of(new StockShortage("S006", "Clean Code", 5, 10)));
                });
        verify(orderRepository, never()).updateStatus(any(), any(), any());
    }

    @Test
    void duyet_donDaDuyet_baoConflict() {
        when(orderRepository.findWithDetailsByMaDon("DH001"))
                .thenReturn(Optional.of(TestData.dh001(OrderStatus.APPROVED)));

        assertThatThrownBy(() -> orderService.approve("DH001"))
                .isInstanceOfSatisfying(BusinessException.class,
                        ex -> assertThat(ex.getErrorCode()).isEqualTo(ErrorCode.ORDER_STATUS_CONFLICT));
    }

    @Test
    void duyet_nguoiKhacVuaXuLy_baoConflict() {
        when(orderRepository.findWithDetailsByMaDon("DH001"))
                .thenReturn(Optional.of(TestData.dh001(OrderStatus.PENDING)));
        when(orderRepository.updateStatus("DH001", OrderStatus.PENDING, OrderStatus.APPROVED)).thenReturn(0);

        assertThatThrownBy(() -> orderService.approve("DH001"))
                .isInstanceOfSatisfying(BusinessException.class,
                        ex -> assertThat(ex.getErrorCode()).isEqualTo(ErrorCode.ORDER_STATUS_CONFLICT));
    }

    @Test
    void huy_donDaDuyet_chuyenTuDaDuyetSangDaHuy() {
        when(orderRepository.findWithDetailsByMaDon("DH001"))
                .thenReturn(Optional.of(TestData.dh001(OrderStatus.APPROVED)),
                        Optional.of(TestData.dh001(OrderStatus.CANCELLED)));
        when(orderRepository.cancelOrder("DH001", OrderStatus.APPROVED, PaymentStatus.UNPAID,
                OrderStatus.CANCELLED, PaymentStatus.UNPAID, REASON)).thenReturn(1);

        var result = orderService.cancel("DH001", REASON);

        assertThat(result.trangThai()).isEqualTo(OrderStatus.CANCELLED);
    }

    @Test
    void huy_donChuyenKhoanDaNhanTien_chuyenSangChoHoanTien() {
        Order paid = TestData.dh001(OrderStatus.PENDING);
        paid.setPhuongThucTT(PaymentMethod.BANK_TRANSFER);
        paid.setTrangThaiTT(PaymentStatus.PAID);
        Order cancelled = TestData.dh001(OrderStatus.CANCELLED);
        cancelled.setPhuongThucTT(PaymentMethod.BANK_TRANSFER);
        cancelled.setTrangThaiTT(PaymentStatus.PENDING_REFUND);
        when(orderRepository.findWithDetailsByMaDon("DH001")).thenReturn(Optional.of(paid), Optional.of(cancelled));
        when(orderRepository.cancelOrder("DH001", OrderStatus.PENDING, PaymentStatus.PAID,
                OrderStatus.CANCELLED, PaymentStatus.PENDING_REFUND, REASON)).thenReturn(1);

        var result = orderService.cancel("DH001", REASON);

        assertThat(result.trangThai()).isEqualTo(OrderStatus.CANCELLED);
        assertThat(result.trangThaiTT()).isEqualTo(PaymentStatus.PENDING_REFUND);
    }

    @Test
    void xacNhanHoanTien_donChoHoanTien_chuyenSangDaHoanTien() {
        Order pendingRefund = TestData.dh001(OrderStatus.CANCELLED);
        pendingRefund.setPhuongThucTT(PaymentMethod.BANK_TRANSFER);
        pendingRefund.setTrangThaiTT(PaymentStatus.PENDING_REFUND);
        Order refunded = TestData.dh001(OrderStatus.CANCELLED);
        refunded.setPhuongThucTT(PaymentMethod.BANK_TRANSFER);
        refunded.setTrangThaiTT(PaymentStatus.REFUNDED);
        when(orderRepository.findWithDetailsByMaDon("DH001"))
                .thenReturn(Optional.of(pendingRefund), Optional.of(refunded));
        when(orderRepository.updateRefundStatus("DH001", OrderStatus.CANCELLED,
                PaymentStatus.PENDING_REFUND, PaymentStatus.REFUNDED)).thenReturn(1);

        var result = orderService.confirmRefund("DH001");

        assertThat(result.trangThaiTT()).isEqualTo(PaymentStatus.REFUNDED);
    }

    @Test
    void xacNhanHoanTien_khongChoHoanTien_biChan() {
        Order order = TestData.dh001(OrderStatus.CANCELLED);
        order.setTrangThaiTT(PaymentStatus.UNPAID);
        when(orderRepository.findWithDetailsByMaDon("DH001")).thenReturn(Optional.of(order));

        assertThatThrownBy(() -> orderService.confirmRefund("DH001"))
                .isInstanceOfSatisfying(BusinessException.class,
                        ex -> assertThat(ex.getErrorCode()).isEqualTo(ErrorCode.PAYMENT_CONFLICT));
        verify(orderRepository, never()).updateRefundStatus(any(), any(), any(), any());
    }

    @Test
    void huy_donDangGiao_biChan() {
        when(orderRepository.findWithDetailsByMaDon("DH001"))
                .thenReturn(Optional.of(TestData.dh001(OrderStatus.SHIPPING)));

        assertThatThrownBy(() -> orderService.cancel("DH001", REASON))
                .isInstanceOfSatisfying(BusinessException.class,
                        ex -> assertThat(ex.getErrorCode()).isEqualTo(ErrorCode.ORDER_STATUS_CONFLICT));
        verify(orderRepository, never()).cancelOrder(any(), any(), any(), any(), any(), any());
    }

    @Test
    void huy_donHoanThanh_biChan() {
        when(orderRepository.findWithDetailsByMaDon("DH001"))
                .thenReturn(Optional.of(TestData.dh001(OrderStatus.COMPLETED)));

        assertThatThrownBy(() -> orderService.cancel("DH001", REASON))
                .isInstanceOfSatisfying(BusinessException.class,
                        ex -> assertThat(ex.getErrorCode()).isEqualTo(ErrorCode.ORDER_STATUS_CONFLICT));
        verify(orderRepository, never()).cancelOrder(any(), any(), any(), any(), any(), any());
    }

    @Test
    void banGiao_donDaDuyet_chuyenSangDangGiao() {
        when(orderRepository.findWithDetailsByMaDon("DH001"))
                .thenReturn(Optional.of(TestData.dh001(OrderStatus.APPROVED)),
                        Optional.of(TestData.dh001(OrderStatus.SHIPPING)));
        when(orderRepository.updateStatus("DH001", OrderStatus.APPROVED, OrderStatus.SHIPPING)).thenReturn(1);

        var result = orderService.ship("DH001");

        assertThat(result.trangThai()).isEqualTo(OrderStatus.SHIPPING);
    }

    @Test
    void banGiao_donChoDuyet_baoConflict() {
        when(orderRepository.findWithDetailsByMaDon("DH001"))
                .thenReturn(Optional.of(TestData.dh001(OrderStatus.PENDING)));

        assertThatThrownBy(() -> orderService.ship("DH001"))
                .isInstanceOfSatisfying(BusinessException.class,
                        ex -> assertThat(ex.getErrorCode()).isEqualTo(ErrorCode.ORDER_STATUS_CONFLICT));
        verify(orderRepository, never()).updateStatus(any(), any(), any());
    }

    @Test
    void giaoThatBai_donCOD_huyVaGiuChuaThanhToan() {
        when(orderRepository.findWithDetailsByMaDon("DH001"))
                .thenReturn(Optional.of(TestData.dh001(OrderStatus.SHIPPING)),
                        Optional.of(TestData.dh001(OrderStatus.CANCELLED)));
        when(orderRepository.cancelOrder("DH001", OrderStatus.SHIPPING, PaymentStatus.UNPAID,
                OrderStatus.CANCELLED, PaymentStatus.UNPAID, REASON)).thenReturn(1);

        var result = orderService.deliveryFailed("DH001", REASON);

        assertThat(result.trangThai()).isEqualTo(OrderStatus.CANCELLED);
        assertThat(result.trangThaiTT()).isEqualTo(PaymentStatus.UNPAID);
    }

    @Test
    void giaoThatBai_donChuyenKhoanDaTra_chuyenSangChoHoanTien() {
        Order shipping = TestData.dh001(OrderStatus.SHIPPING);
        shipping.setPhuongThucTT(PaymentMethod.BANK_TRANSFER);
        shipping.setTrangThaiTT(PaymentStatus.PAID);
        Order cancelled = TestData.dh001(OrderStatus.CANCELLED);
        cancelled.setPhuongThucTT(PaymentMethod.BANK_TRANSFER);
        cancelled.setTrangThaiTT(PaymentStatus.PENDING_REFUND);
        when(orderRepository.findWithDetailsByMaDon("DH001"))
                .thenReturn(Optional.of(shipping), Optional.of(cancelled));
        when(orderRepository.cancelOrder("DH001", OrderStatus.SHIPPING, PaymentStatus.PAID,
                OrderStatus.CANCELLED, PaymentStatus.PENDING_REFUND, REASON)).thenReturn(1);

        var result = orderService.deliveryFailed("DH001", REASON);

        assertThat(result.trangThaiTT()).isEqualTo(PaymentStatus.PENDING_REFUND);
    }

    @Test
    void giaoThatBai_donChuaBanGiao_baoConflict() {
        when(orderRepository.findWithDetailsByMaDon("DH001"))
                .thenReturn(Optional.of(TestData.dh001(OrderStatus.APPROVED)));

        assertThatThrownBy(() -> orderService.deliveryFailed("DH001", REASON))
                .isInstanceOfSatisfying(BusinessException.class,
                        ex -> assertThat(ex.getErrorCode()).isEqualTo(ErrorCode.ORDER_STATUS_CONFLICT));
        verify(orderRepository, never()).cancelOrder(any(), any(), any(), any(), any(), any());
    }

    @Test
    void xacNhanThanhToan_donChuyenKhoanDaHuy_chuyenSangChoHoanTien() {
        Order cancelled = TestData.dh001(OrderStatus.CANCELLED);
        cancelled.setPhuongThucTT(PaymentMethod.BANK_TRANSFER);
        Order pendingRefund = TestData.dh001(OrderStatus.CANCELLED);
        pendingRefund.setPhuongThucTT(PaymentMethod.BANK_TRANSFER);
        pendingRefund.setTrangThaiTT(PaymentStatus.PENDING_REFUND);
        when(orderRepository.findWithDetailsByMaDon("DH001"))
                .thenReturn(Optional.of(cancelled), Optional.of(pendingRefund));
        when(orderRepository.updateRefundStatus("DH001", OrderStatus.CANCELLED,
                PaymentStatus.UNPAID, PaymentStatus.PENDING_REFUND)).thenReturn(1);

        var result = orderService.confirmPayment("DH001");

        assertThat(result.trangThaiTT()).isEqualTo(PaymentStatus.PENDING_REFUND);
        verify(orderRepository, never()).updatePaymentStatus(any(), any(), any(), any());
    }

    @Test
    void nguoiMuaTuHuy_donDaDuyet_biChan() {
        when(orderRepository.findWithDetailsByMaDon("DH001"))
                .thenReturn(Optional.of(TestData.dh001(OrderStatus.APPROVED)));

        assertThatThrownBy(() -> orderService.cancelMine("TK003", "DH001", REASON))
                .isInstanceOfSatisfying(BusinessException.class,
                        ex -> assertThat(ex.getErrorCode()).isEqualTo(ErrorCode.ORDER_STATUS_CONFLICT));
    }

    @Test
    void nguoiMuaXemDonCuaNguoiKhac_khongTimThay() {
        when(orderRepository.findWithDetailsByMaDon("DH001"))
                .thenReturn(Optional.of(TestData.dh001(OrderStatus.PENDING)));

        assertThatThrownBy(() -> orderService.getMine("TK004", "DH001"))
                .isInstanceOfSatisfying(BusinessException.class,
                        ex -> assertThat(ex.getErrorCode()).isEqualTo(ErrorCode.NOT_FOUND));
    }

    @Test
    void datHang_vuotTonKho_baoOutOfStock() {
        when(bookRepository.findAllById(any()))
                .thenReturn(List.of(TestData.book("S006", "Clean Code", 450000, 5)));
        var request = new CreateOrderRequest(List.of(
                new OrderItemRequest("S006", 3), new OrderItemRequest("s006", 3)), null, null, null, null, null,
                PaymentMethod.COD);

        // 3 + 3 = 6 > tồn 5 (dòng trùng mã được gộp lại)
        assertThatThrownBy(() -> orderService.create("TK003", request))
                .isInstanceOfSatisfying(BusinessException.class,
                        ex -> assertThat(ex.getErrorCode()).isEqualTo(ErrorCode.OUT_OF_STOCK));
        verify(orderRepository, never()).save(any());
    }
}
