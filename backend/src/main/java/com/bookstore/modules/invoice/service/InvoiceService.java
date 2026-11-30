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
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Service
@RequiredArgsConstructor
public class InvoiceService {

    private final InvoiceRepository invoiceRepository;
    private final OrderRepository orderRepository;
    private final OrderPricingService pricingService;
    private final IdGenerator idGenerator;
    private final AuditLogService auditLogService;

    @Transactional(readOnly = true)
    public InvoicePreviewDto preview(String maDon) {
        Order order = loadInvoiceableOrder(maDon);
        PriceSummary price = pricingService.calculate(order);
        return new InvoicePreviewDto(maDon, price.tamTinh(), price.chietKhau(), price.tongTien(),
                order.getKhuyenMai() == null ? null : order.getKhuyenMai().getMaKM(),
                order.getKhuyenMai() == null ? null : order.getKhuyenMai().getPhanTramGiam(),
                order.getPhuongThucTT(), order.getTrangThaiTT());
    }

    /**
     * BR-14, BR-15, BR-16: chỉ lập cho đơn đã duyệt, mỗi đơn một hóa đơn, tổng tiền tính lại ở server.
     * BR-21: đơn chuyển khoản (đã nhận tiền) tự ghi tiền khách đưa = tổng tiền, tiền thối = 0;
     *        đơn COD nhập tiền khách đưa cho người giao, lập hóa đơn xong đơn chuyển sang "Đã thanh toán".
     */
    @Transactional
    public InvoiceDetailDto create(CreateInvoiceRequest request) {
        Order order = loadInvoiceableOrder(request.maDon());
        PriceSummary price = pricingService.calculate(order);

        BigDecimal tienKhachDua;
        if (order.getPhuongThucTT() == PaymentMethod.BANK_TRANSFER) {
            tienKhachDua = price.tongTien();
        } else {
            tienKhachDua = request.tienKhachDua();
            if (tienKhachDua == null) {
                throw new BusinessException(ErrorCode.VALIDATION_ERROR, "Vui lòng nhập tiền khách đưa");
            }
            if (tienKhachDua.compareTo(price.tongTien()) < 0) {
                throw new BusinessException(ErrorCode.INSUFFICIENT_PAYMENT,
                        "Tiền khách đưa không đủ, cần tối thiểu " + MoneyUtils.format(price.tongTien()));
            }
        }

        Invoice invoice = new Invoice();
        invoice.setMaHoaDon(idGenerator.nextInvoiceId());
        invoice.setOrder(order);
        invoice.setTongTien(price.tongTien());
        invoice.setTienKhachDua(tienKhachDua);
        invoice.setTienThoi(tienKhachDua.subtract(price.tongTien()));
        invoice.setNgayLap(LocalDateTime.now());
        invoiceRepository.save(invoice);
        order.setTrangThaiTT(PaymentStatus.PAID);

        auditLogService.log(AuditAction.INVOICE_CREATE, "Hóa đơn", invoice.getMaHoaDon(),
                "Lập hóa đơn cho đơn " + order.getMaDon() + ", tổng " + MoneyUtils.format(price.tongTien()));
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
        Invoice invoice = invoiceRepository.findById(maHoaDon)
                .orElseThrow(() -> new ResourceNotFoundException("hóa đơn", maHoaDon));
        Order order = orderRepository.findWithDetailsByMaDon(invoice.getOrder().getMaDon())
                .orElseThrow(() -> new ResourceNotFoundException("đơn hàng", invoice.getOrder().getMaDon()));
        return InvoiceMapper.toDetail(invoice,
                OrderMapper.toDetail(order, pricingService.calculate(order), maHoaDon));
    }

    private Order loadInvoiceableOrder(String maDon) {
        Order order = orderRepository.findWithDetailsByMaDon(maDon)
                .orElseThrow(() -> new ResourceNotFoundException("đơn hàng", maDon));
        if (order.getTrangThai() != OrderStatus.APPROVED) {
            throw new BusinessException(ErrorCode.ORDER_STATUS_CONFLICT, "Chỉ lập hóa đơn cho đơn hàng đã duyệt");
        }
        if (invoiceRepository.existsByOrderMaDon(maDon)) {
            throw new BusinessException(ErrorCode.INVOICE_EXISTS);
        }
        return order;
    }
}
