package com.bookstore.modules.invoice;

import com.bookstore.common.enums.OrderStatus;
import com.bookstore.common.enums.PaymentMethod;
import com.bookstore.common.enums.PaymentStatus;
import com.bookstore.common.exception.BusinessException;
import com.bookstore.common.exception.ErrorCode;
import com.bookstore.common.util.IdGenerator;
import com.bookstore.modules.audit.service.AuditLogService;
import com.bookstore.modules.invoice.dto.InvoiceDtos.CreateInvoiceRequest;
import com.bookstore.modules.invoice.entity.Invoice;
import com.bookstore.modules.invoice.repository.InvoiceRepository;
import com.bookstore.modules.invoice.service.InvoiceService;
import com.bookstore.modules.order.TestData;
import com.bookstore.modules.order.entity.Order;
import com.bookstore.modules.order.repository.OrderRepository;
import com.bookstore.modules.order.service.OrderPricingService;
import com.bookstore.modules.user.repository.UserRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.time.LocalDateTime;
import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class InvoiceServiceTest {

    @Mock
    private InvoiceRepository invoiceRepository;
    @Mock
    private OrderRepository orderRepository;
    @Mock
    private UserRepository userRepository;
    @Mock
    private IdGenerator idGenerator;
    @Mock
    private AuditLogService auditLogService;

    private InvoiceService invoiceService;

    @BeforeEach
    void setUp() {
        invoiceService = new InvoiceService(invoiceRepository, orderRepository, userRepository,
                new OrderPricingService(), idGenerator, auditLogService);
    }

    @Test
    void lapHoaDon_donChuyenKhoanDaNhanTien_luuNguoiLap() {
        Order order = TestData.dh002(OrderStatus.SHIPPING);
        order.setPhuongThucTT(PaymentMethod.BANK_TRANSFER);
        order.setTrangThaiTT(PaymentStatus.PAID);
        when(orderRepository.findWithDetailsByMaDon("DH002")).thenReturn(Optional.of(order));
        when(invoiceRepository.existsByOrderMaDon("DH002")).thenReturn(false);
        when(idGenerator.nextInvoiceId()).thenReturn("HD100");
        when(userRepository.findById("TK002")).thenReturn(Optional.of(TestData.staff()));
        when(orderRepository.completeIfShipping("DH002", OrderStatus.SHIPPING, OrderStatus.COMPLETED,
                PaymentStatus.PAID)).thenReturn(1);

        var invoice = invoiceService.create("TK002", new CreateInvoiceRequest("DH002"));

        assertThat(invoice.maHoaDon()).isEqualTo("HD100");
        assertThat(invoice.tongTien()).isEqualByComparingTo("241200");
        assertThat(invoice.nguoiLap()).isEqualTo("Trần Thu Hà");
    }

    @Test
    void lapHoaDon_donChuyenKhoanChuaNhanTien_biTuChoi() {
        Order order = TestData.dh002(OrderStatus.SHIPPING);
        order.setPhuongThucTT(PaymentMethod.BANK_TRANSFER);
        order.setTrangThaiTT(PaymentStatus.UNPAID);
        when(orderRepository.findWithDetailsByMaDon("DH002")).thenReturn(Optional.of(order));
        when(invoiceRepository.existsByOrderMaDon("DH002")).thenReturn(false);

        assertThatThrownBy(() -> invoiceService.create("TK002", new CreateInvoiceRequest("DH002")))
                .isInstanceOfSatisfying(BusinessException.class,
                        ex -> assertThat(ex.getErrorCode()).isEqualTo(ErrorCode.PAYMENT_REQUIRED));
        verify(invoiceRepository, never()).save(any());
    }

    @Test
    void lapHoaDon_donCOD_giaoThanhCong_chuyenSangHoanThanhVaDaThanhToan() {
        Order order = TestData.dh001(OrderStatus.SHIPPING);
        when(orderRepository.findWithDetailsByMaDon("DH001")).thenReturn(Optional.of(order));
        when(invoiceRepository.existsByOrderMaDon("DH001")).thenReturn(false);
        when(idGenerator.nextInvoiceId()).thenReturn("HD101");
        when(userRepository.findById("TK002")).thenReturn(Optional.of(TestData.staff()));
        when(orderRepository.completeIfShipping("DH001", OrderStatus.SHIPPING, OrderStatus.COMPLETED,
                PaymentStatus.PAID)).thenReturn(1);

        var invoice = invoiceService.create("TK002", new CreateInvoiceRequest("DH001"));

        assertThat(invoice.order().trangThai()).isEqualTo(OrderStatus.COMPLETED);
        assertThat(invoice.order().trangThaiTT()).isEqualTo(PaymentStatus.PAID);
        assertThat(invoice.tongTien()).isEqualByComparingTo("217000");
    }

    @Test
    void lapHoaDon_donVuaGhiNhanGiaoThatBaiSongSong_baoConflict() {
        Order order = TestData.dh001(OrderStatus.SHIPPING);
        when(orderRepository.findWithDetailsByMaDon("DH001")).thenReturn(Optional.of(order));
        when(invoiceRepository.existsByOrderMaDon("DH001")).thenReturn(false);
        when(idGenerator.nextInvoiceId()).thenReturn("HD102");
        when(userRepository.findById("TK002")).thenReturn(Optional.of(TestData.staff()));
        when(orderRepository.completeIfShipping("DH001", OrderStatus.SHIPPING, OrderStatus.COMPLETED,
                PaymentStatus.PAID)).thenReturn(0);

        assertThatThrownBy(() -> invoiceService.create("TK002", new CreateInvoiceRequest("DH001")))
                .isInstanceOfSatisfying(BusinessException.class,
                        ex -> assertThat(ex.getErrorCode()).isEqualTo(ErrorCode.ORDER_STATUS_CONFLICT));
    }

    @Test
    void lapHoaDon_donChuaDuyet_biTuChoi() {
        when(orderRepository.findWithDetailsByMaDon("DH001"))
                .thenReturn(Optional.of(TestData.dh001(OrderStatus.PENDING)));

        assertThatThrownBy(() -> invoiceService.create("TK002", new CreateInvoiceRequest("DH001")))
                .isInstanceOfSatisfying(BusinessException.class,
                        ex -> assertThat(ex.getErrorCode()).isEqualTo(ErrorCode.ORDER_STATUS_CONFLICT));
    }

    @Test
    void lapHoaDon_donDaDuyetChuaBanGiao_biTuChoi() {
        when(orderRepository.findWithDetailsByMaDon("DH001"))
                .thenReturn(Optional.of(TestData.dh001(OrderStatus.APPROVED)));

        assertThatThrownBy(() -> invoiceService.create("TK002", new CreateInvoiceRequest("DH001")))
                .isInstanceOfSatisfying(BusinessException.class,
                        ex -> assertThat(ex.getErrorCode()).isEqualTo(ErrorCode.ORDER_STATUS_CONFLICT));
        verify(invoiceRepository, never()).save(any());
    }

    @Test
    void lapHoaDon_lanThuHai_biTuChoi() {
        when(orderRepository.findWithDetailsByMaDon("DH001"))
                .thenReturn(Optional.of(TestData.dh001(OrderStatus.SHIPPING)));
        when(invoiceRepository.existsByOrderMaDon("DH001")).thenReturn(true);

        assertThatThrownBy(() -> invoiceService.create("TK002", new CreateInvoiceRequest("DH001")))
                .isInstanceOfSatisfying(BusinessException.class,
                        ex -> assertThat(ex.getErrorCode()).isEqualTo(ErrorCode.INVOICE_EXISTS));
    }

    @Test
    void nguoiMuaXemHoaDonCuaMinh_thanhCong_khachKhacBiChan() {
        Order order = TestData.dh001(OrderStatus.COMPLETED);
        Invoice invoice = new Invoice();
        invoice.setMaHoaDon("HD001");
        invoice.setOrder(order);
        invoice.setNhanVien(TestData.staff());
        invoice.setTongTien(java.math.BigDecimal.valueOf(217000));
        invoice.setNgayLap(LocalDateTime.now());

        when(orderRepository.findWithDetailsByMaDon("DH001")).thenReturn(Optional.of(order));
        when(invoiceRepository.findWithStaffByOrderMaDon("DH001")).thenReturn(Optional.of(invoice));

        var result = invoiceService.getMine("TK003", "DH001");
        assertThat(result.maHoaDon()).isEqualTo("HD001");
        assertThat(result.nguoiLap()).isEqualTo("Trần Thu Hà");

        assertThatThrownBy(() -> invoiceService.getMine("TK004", "DH001"))
                .isInstanceOfSatisfying(BusinessException.class,
                        ex -> assertThat(ex.getErrorCode()).isEqualTo(ErrorCode.NOT_FOUND));
    }
}
