package com.bookstore.modules.invoice.service;

import com.bookstore.common.enums.AuditAction;
import com.bookstore.common.enums.OrderStatus;
import com.bookstore.common.enums.PaymentMethod;
import com.bookstore.common.enums.PaymentStatus;
import com.bookstore.common.exception.BusinessException;
import com.bookstore.common.exception.ErrorCode;
import com.bookstore.common.exception.ResourceNotFoundException;
import com.bookstore.common.response.PageResponse;
import com.bookstore.common.util.IdGenerator;
import com.bookstore.common.util.MoneyUtils;
import com.bookstore.modules.audit.service.AuditLogService;
import com.bookstore.modules.invoice.dto.InvoiceDtos.CreateInvoiceRequest;
import com.bookstore.modules.invoice.dto.InvoiceDtos.InvoiceDetailDto;
import com.bookstore.modules.invoice.dto.InvoiceDtos.InvoiceDto;
import com.bookstore.modules.invoice.dto.InvoiceDtos.InvoicePreviewDto;
import com.bookstore.modules.invoice.entity.Invoice;
import com.bookstore.modules.invoice.mapper.InvoiceMapper;
import com.bookstore.modules.invoice.repository.InvoiceRepository;
import com.bookstore.modules.invoice.repository.InvoiceSpecifications;
import com.bookstore.modules.order.entity.Order;
import com.bookstore.modules.order.mapper.OrderMapper;
import com.bookstore.modules.order.repository.OrderRepository;
import com.bookstore.modules.order.service.OrderPricingService;
import com.bookstore.modules.order.service.OrderPricingService.PriceSummary;
import com.bookstore.modules.user.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.LocalDateTime;

@Service
@RequiredArgsConstructor
public class InvoiceService {

    private final InvoiceRepository invoiceRepository;
    private final OrderRepository orderRepository;
    private final UserRepository userRepository;
    private final OrderPricingService pricingService;
    private final IdGenerator idGenerator;
    private final AuditLogService auditLogService;

    @Transactional(readOnly = true)
    public InvoicePreviewDto preview(String maDon) {
        Order order = loadInvoiceableOrder(maDon);
        PriceSummary price = pricingService.calculate(order);
        return new InvoicePreviewDto(maDon, price.tamTinh(), price.chietKhau(), price.tongTien(),
                order.getKhuyenMai() == null ? null : order.getKhuyenMai().getMaKM(),
                order.getKhuyenMai() == null ? null : order.getPhanTramGiam(),
                order.getPhuongThucTT(), order.getTrangThaiTT());
    }

    /**
     * BR-14, BR-15: lập hóa đơn = xác nhận giao thành công. Chỉ lập cho đơn đang giao, mỗi đơn một hóa đơn,
     * tổng tiền tính lại ở server. Đơn chuyển khoản phải đã nhận tiền; đơn COD thu tiền khi giao.
     * Sau khi lập: đơn chuyển "Hoàn thành" và "Đã thanh toán".
     */
    @Transactional
    public InvoiceDetailDto create(String maNV, CreateInvoiceRequest request) {
        Order order = loadInvoiceableOrder(request.maDon());
        if (order.getPhuongThucTT() == PaymentMethod.BANK_TRANSFER && !order.isPaid()) {
            throw new BusinessException(ErrorCode.PAYMENT_REQUIRED);
        }
        PriceSummary price = pricingService.calculate(order);

        Invoice invoice = new Invoice();
        invoice.setMaHoaDon(idGenerator.nextInvoiceId());
        invoice.setOrder(order);
        invoice.setNhanVien(maNV == null ? null : userRepository.findById(maNV).orElse(null));
        invoice.setTongTien(price.tongTien());
        invoice.setNgayLap(LocalDateTime.now());
        invoiceRepository.save(invoice);

        // Bảo vệ nguyên tử chống lập hóa đơn cho đơn vừa bị ghi nhận giao thất bại song song
        if (orderRepository.completeIfShipping(order.getMaDon(), OrderStatus.SHIPPING, OrderStatus.COMPLETED,
                PaymentStatus.PAID) == 0) {
            throw new BusinessException(ErrorCode.ORDER_STATUS_CONFLICT,
                    "Đơn hàng vừa thay đổi trạng thái, không thể lập hóa đơn");
        }
        order.setTrangThai(OrderStatus.COMPLETED);
        order.setTrangThaiTT(PaymentStatus.PAID);

        auditLogService.log(AuditAction.INVOICE_CREATE, "Hóa đơn", invoice.getMaHoaDon(),
                "Giao thành công, lập hóa đơn cho đơn " + order.getMaDon() + ", tổng "
                        + MoneyUtils.format(price.tongTien()));
        return InvoiceMapper.toDetail(invoice, OrderMapper.toDetail(order, price, invoice.getMaHoaDon()));
    }

    @Transactional(readOnly = true)
    public PageResponse<InvoiceDto> search(LocalDate from, LocalDate to, String keyword, Pageable pageable) {
        if (from != null && to != null && from.isAfter(to)) {
            throw new BusinessException(ErrorCode.VALIDATION_ERROR, "Ngày bắt đầu phải trước hoặc bằng ngày kết thúc");
        }
        return PageResponse.from(
                invoiceRepository.findAll(InvoiceSpecifications.filter(from, to, keyword), pageable),
                InvoiceMapper::toDto);
    }

    @Transactional(readOnly = true)
    public InvoiceDetailDto get(String maHoaDon) {
        Invoice invoice = invoiceRepository.findWithStaffByMaHoaDon(maHoaDon)
                .orElseThrow(() -> new ResourceNotFoundException("hóa đơn", maHoaDon));
        Order order = orderRepository.findWithDetailsByMaDon(invoice.getOrder().getMaDon())
                .orElseThrow(() -> new ResourceNotFoundException("đơn hàng", invoice.getOrder().getMaDon()));
        return InvoiceMapper.toDetail(invoice,
                OrderMapper.toDetail(order, pricingService.calculate(order), maHoaDon));
    }

    @Transactional(readOnly = true)
    public InvoiceDetailDto getMine(String maTK, String maDon) {
        Order order = orderRepository.findWithDetailsByMaDon(maDon)
                .orElseThrow(() -> new ResourceNotFoundException("đơn hàng", maDon));
        if (!order.getUser().getMaTK().equals(maTK)) {
            throw new ResourceNotFoundException("đơn hàng", maDon);
        }
        Invoice invoice = invoiceRepository.findWithStaffByOrderMaDon(maDon)
                .orElseThrow(() -> new ResourceNotFoundException("hóa đơn của đơn hàng", maDon));
        return InvoiceMapper.toDetail(invoice,
                OrderMapper.toDetail(order, pricingService.calculate(order), invoice.getMaHoaDon()));
    }

    private Order loadInvoiceableOrder(String maDon) {
        Order order = orderRepository.findWithDetailsByMaDon(maDon)
                .orElseThrow(() -> new ResourceNotFoundException("đơn hàng", maDon));
        if (order.getTrangThai() != OrderStatus.SHIPPING) {
            throw new BusinessException(ErrorCode.ORDER_STATUS_CONFLICT,
                    "Chỉ lập hóa đơn khi đơn đang giao (xác nhận giao thành công)");
        }
        if (invoiceRepository.existsByOrderMaDon(maDon)) {
            throw new BusinessException(ErrorCode.INVOICE_EXISTS);
        }
        return order;
    }
}
