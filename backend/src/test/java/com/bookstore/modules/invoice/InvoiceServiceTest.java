package com.bookstore.modules.invoice;

import com.bookstore.common.enums.OrderStatus;
import com.bookstore.common.enums.PaymentMethod;
import com.bookstore.common.enums.PaymentStatus;
import com.bookstore.modules.audit.service.AuditLogService;
import com.bookstore.modules.order.entity.Order;
import com.bookstore.common.exception.BusinessException;
import com.bookstore.common.exception.ErrorCode;
import com.bookstore.common.util.IdGenerator;
import com.bookstore.modules.invoice.dto.InvoiceDtos.CreateInvoiceRequest;
import com.bookstore.modules.invoice.repository.InvoiceRepository;
import com.bookstore.modules.invoice.service.InvoiceService;
import com.bookstore.modules.order.TestData;
import com.bookstore.modules.order.repository.OrderRepository;
import com.bookstore.modules.order.service.OrderPricingService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.math.BigDecimal;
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
    private IdGenerator idGenerator;
    @Mock
    private AuditLogService auditLogService;

    private InvoiceService invoiceService;

    @BeforeEach
    void setUp() {
        invoiceService = new InvoiceService(invoiceRepository, orderRepository, new OrderPricingService(), idGenerator,
                auditLogService);
    }

    @Test
    void lapHoaDon_donChuyenKhoan_tuGhiTienThoiBangKhong() {
        Order order = TestData.dh002(OrderStatus.APPROVED);
        order.setPhuongThucTT(PaymentMethod.BANK_TRANSFER);
        order.setTrangThaiTT(PaymentStatus.PAID);
        when(orderRepository.findWithDetailsByMaDon("DH002")).thenReturn(Optional.of(order));
        when(invoiceRepository.existsByOrderMaDon("DH002")).thenReturn(false);
        when(idGenerator.nextInvoiceId()).thenReturn("HD100");

        var invoice = invoiceService.create(new CreateInvoiceRequest("DH002", null));

        assertThat(invoice.tienKhachDua()).isEqualByComparingTo("241200");
        assertThat(invoice.tienThoi()).isEqualByComparingTo("0");
    }

    @Test
    void lapHoaDon_donCOD_chuyenSangDaThanhToan() {
        Order order = TestData.dh001(OrderStatus.APPROVED);
        when(orderRepository.findWithDetailsByMaDon("DH001")).thenReturn(Optional.of(order));
        when(invoiceRepository.existsByOrderMaDon("DH001")).thenReturn(false);
        when(idGenerator.nextInvoiceId()).thenReturn("HD101");

        invoiceService.create(new CreateInvoiceRequest("DH001", BigDecimal.valueOf(250000)));

        assertThat(order.getTrangThaiTT()).isEqualTo(PaymentStatus.PAID);
    }

    @Test
    void lapHoaDon_dh002_tinhTienThoiDung() {
        when(orderRepository.findWithDetailsByMaDon("DH002"))
                .thenReturn(Optional.of(TestData.dh002(OrderStatus.APPROVED)));
        when(invoiceRepository.existsByOrderMaDon("DH002")).thenReturn(false);
        when(idGenerator.nextInvoiceId()).thenReturn("HD002");

        var invoice = invoiceService.create(new CreateInvoiceRequest("DH002", BigDecimal.valueOf(250000)));

        assertThat(invoice.maHoaDon()).isEqualTo("HD002");
        assertThat(invoice.tongTien()).isEqualByComparingTo("241200");
        assertThat(invoice.tienThoi()).isEqualByComparingTo("8800");
        assertThat(invoice.order().chietKhau()).isEqualByComparingTo("26800");
    }

    @Test
    void lapHoaDon_tienKhachDuaThieu_biTuChoi() {
        when(orderRepository.findWithDetailsByMaDon("DH001"))
                .thenReturn(Optional.of(TestData.dh001(OrderStatus.APPROVED)));
        when(invoiceRepository.existsByOrderMaDon("DH001")).thenReturn(false);

        assertThatThrownBy(() -> invoiceService.create(new CreateInvoiceRequest("DH001", BigDecimal.valueOf(200000))))
                .isInstanceOfSatisfying(BusinessException.class,
                        ex -> assertThat(ex.getErrorCode()).isEqualTo(ErrorCode.INSUFFICIENT_PAYMENT));
        verify(invoiceRepository, never()).save(any());
    }

    @Test
    void lapHoaDon_donChuaDuyet_biTuChoi() {
        when(orderRepository.findWithDetailsByMaDon("DH001"))
                .thenReturn(Optional.of(TestData.dh001(OrderStatus.PENDING)));

        assertThatThrownBy(() -> invoiceService.create(new CreateInvoiceRequest("DH001", BigDecimal.valueOf(250000))))
                .isInstanceOfSatisfying(BusinessException.class,
                        ex -> assertThat(ex.getErrorCode()).isEqualTo(ErrorCode.ORDER_STATUS_CONFLICT));
    }

    @Test
    void lapHoaDon_lanThuHai_biTuChoi() {
        when(orderRepository.findWithDetailsByMaDon("DH001"))
                .thenReturn(Optional.of(TestData.dh001(OrderStatus.APPROVED)));
        when(invoiceRepository.existsByOrderMaDon("DH001")).thenReturn(true);

        assertThatThrownBy(() -> invoiceService.create(new CreateInvoiceRequest("DH001", BigDecimal.valueOf(250000))))
                .isInstanceOfSatisfying(BusinessException.class,
                        ex -> assertThat(ex.getErrorCode()).isEqualTo(ErrorCode.INVOICE_EXISTS));
    }
}
