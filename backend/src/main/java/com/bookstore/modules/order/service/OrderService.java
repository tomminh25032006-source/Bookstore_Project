package com.bookstore.modules.order.service;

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
import com.bookstore.modules.book.entity.Book;
import com.bookstore.modules.book.repository.BookRepository;
import com.bookstore.modules.invoice.entity.Invoice;
import com.bookstore.modules.invoice.repository.InvoiceRepository;
import com.bookstore.modules.order.dto.OrderDtos.CreateOrderRequest;
import com.bookstore.modules.order.dto.OrderDtos.OrderDetailDto;
import com.bookstore.modules.order.dto.OrderDtos.OrderFilter;
import com.bookstore.modules.order.dto.OrderDtos.OrderItemRequest;
import com.bookstore.modules.order.dto.OrderDtos.OrderSummaryDto;
import com.bookstore.modules.order.dto.OrderDtos.StockShortage;
import com.bookstore.modules.order.entity.Order;
import com.bookstore.modules.order.entity.OrderItem;
import com.bookstore.modules.order.mapper.OrderMapper;
import com.bookstore.modules.order.repository.OrderRepository;
import com.bookstore.modules.order.repository.OrderSpecifications;
import com.bookstore.modules.profile.dto.ProfileDtos.AddressRequest;
import com.bookstore.modules.profile.entity.Address;
import com.bookstore.modules.profile.service.ProfileService;
import com.bookstore.modules.promotion.entity.Promotion;
import com.bookstore.modules.promotion.service.PromotionService;
import com.bookstore.modules.user.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.StringUtils;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.function.Function;
import java.util.stream.Collectors;

/**
 * Nghiệp vụ đơn hàng. Việc trừ / hoàn tồn kho do trigger trg_DonHang_CapNhatKho thực hiện (QĐ-1);
 * service chỉ kiểm tra trước để báo lỗi rõ ràng và đổi trạng thái bằng câu UPDATE có điều kiện (QĐ-2).
 */
@Service
@RequiredArgsConstructor
public class OrderService {

    private static final String ENTITY = "Đơn hàng";

    private final OrderRepository orderRepository;
    private final BookRepository bookRepository;
    private final UserRepository userRepository;
    private final InvoiceRepository invoiceRepository;
    private final PromotionService promotionService;
    private final ProfileService profileService;
    private final OrderPricingService pricingService;
    private final IdGenerator idGenerator;
    private final AuditLogService auditLogService;

    // ===================== Người mua hàng =====================

    @Transactional
    public OrderDetailDto create(String maTK, CreateOrderRequest request) {
        // BR-08: gộp các dòng trùng mã sách
        Map<String, Integer> quantities = request.items().stream()
                .collect(Collectors.toMap(i -> i.maSach().trim().toUpperCase(), OrderItemRequest::soLuong,
                        Integer::sum, LinkedHashMap::new));

        Map<String, Book> books = bookRepository.findAllById(quantities.keySet()).stream()
                .collect(Collectors.toMap(Book::getMaSach, Function.identity()));
        quantities.keySet().stream()
                .filter(id -> !books.containsKey(id))
                .findFirst()
                .ifPresent(id -> {
                    throw new ResourceNotFoundException("sách", id);
                });

        // BR-09: chỉ kiểm tra tồn kho, chưa trừ (trừ khi nhân viên duyệt)
        List<StockShortage> shortages = quantities.entrySet().stream()
                .map(e -> books.get(e.getKey()))
                .filter(b -> b.getSoLuongTon() < quantities.get(b.getMaSach()))
                .map(b -> new StockShortage(b.getMaSach(), b.getTenSach(), b.getSoLuongTon(),
                        quantities.get(b.getMaSach())))
                .toList();
        throwIfShortage(shortages);

        Order order = new Order();
        order.setMaDon(idGenerator.nextOrderId());
        order.setUser(userRepository.getReferenceById(maTK));
        order.setNgayDat(LocalDateTime.now());
        order.setTrangThai(OrderStatus.PENDING);
        order.setPhuongThucTT(request.phuongThucTT());
        order.setTrangThaiTT(PaymentStatus.UNPAID);
        order.setGhiChu(StringUtils.hasText(request.ghiChu()) ? request.ghiChu().trim() : null);
        applyDelivery(maTK, request, order);
        if (StringUtils.hasText(request.maKM())) {
            Promotion promo = promotionService.requireValid(request.maKM());
            order.setKhuyenMai(promo);
            order.setPhanTramGiam(promo.getPhanTramGiam());
        } else {
            order.setPhanTramGiam(BigDecimal.ZERO);
        }
        // BR-10: DonGiaBan = GiaBia tại thời điểm đặt (gán trong constructor OrderItem)
        quantities.forEach((maSach, soLuong) -> order.addItem(new OrderItem(books.get(maSach), soLuong)));

        orderRepository.save(order);
        OrderDetailDto result = toDetail(loadDetails(order.getMaDon()));
        auditLogService.log(AuditAction.ORDER_CREATE, ENTITY, order.getMaDon(),
                "Đặt đơn " + MoneyUtils.format(result.tongTien()) + " – " + order.getPhuongThucTT().getDbValue());
        return result;
    }

    @Transactional(readOnly = true)
    public PageResponse<OrderSummaryDto> listMine(String maTK, OrderStatus trangThai, Pageable pageable) {
        return search(OrderFilter.ofCustomer(maTK, trangThai), pageable);
    }

    @Transactional(readOnly = true)
    public OrderDetailDto getMine(String maTK, String maDon) {
        return toDetail(loadOwned(maTK, maDon));
    }

    /**
     * Người mua tự hủy được mọi đơn còn "Chờ duyệt" (nhà sách chưa xử lý, chưa trừ kho).
     * Đơn đã xác nhận thanh toán chuyển sang "Chờ hoàn tiền". Từ "Đã duyệt" trở đi phải liên hệ nhà sách.
     */
    @Transactional
    public OrderDetailDto cancelMine(String maTK, String maDon, String lyDo) {
        Order order = loadOwned(maTK, maDon);
        if (order.getTrangThai() != OrderStatus.PENDING) {
            throw new BusinessException(ErrorCode.ORDER_STATUS_CONFLICT,
                    "Chỉ có thể tự hủy đơn hàng đang chờ duyệt. Vui lòng liên hệ nhà sách để được hỗ trợ.");
        }
        PaymentStatus currentPayment = order.getTrangThaiTT();
        PaymentStatus nextPayment = refundIfPaid(currentPayment);
        String reason = lyDo.trim();
        cancelOrder(maDon, OrderStatus.PENDING, currentPayment, nextPayment, reason);
        auditLogService.log(AuditAction.ORDER_CANCEL_BY_CUSTOMER, ENTITY, maDon,
                "Người mua tự hủy đơn: " + reason + refundNote(nextPayment));
        return toDetail(loadDetails(maDon));
    }

    // ===================== Nhân viên bán hàng =====================

    @Transactional(readOnly = true)
    public PageResponse<OrderSummaryDto> search(OrderFilter filter, Pageable pageable) {
        Page<Order> page = orderRepository.findAll(OrderSpecifications.filter(filter), pageable);
        Map<String, String> invoiceIds = invoiceIdsOf(page.getContent());
        List<OrderSummaryDto> items = page.getContent().stream()
                .map(o -> OrderMapper.toSummary(o, pricingService.calculate(o), invoiceIds.get(o.getMaDon())))
                .toList();
        return PageResponse.of(page, items);
    }

    @Transactional(readOnly = true)
    public OrderDetailDto get(String maDon) {
        return toDetail(loadDetails(maDon));
    }

    /**
     * BR-12: chỉ duyệt đơn "Chờ duyệt", mọi sách đều đủ tồn kho. Trigger trừ kho.
     * BR-20: đơn chuyển khoản phải được xác nhận đã nhận tiền trước khi duyệt.
     */
    @Transactional
    public OrderDetailDto approve(String maDon) {
        Order order = loadDetails(maDon);
        if (order.getTrangThai() != OrderStatus.PENDING) {
            throw new BusinessException(ErrorCode.ORDER_STATUS_CONFLICT, "Chỉ duyệt được đơn hàng đang chờ duyệt");
        }
        if (order.getPhuongThucTT() == PaymentMethod.BANK_TRANSFER && !order.isPaid()) {
            throw new BusinessException(ErrorCode.PAYMENT_REQUIRED);
        }
        List<StockShortage> shortages = order.getItems().stream()
                .filter(i -> i.getBook().getSoLuongTon() < i.getSoLuong())
                .map(i -> new StockShortage(i.getBook().getMaSach(), i.getBook().getTenSach(),
                        i.getBook().getSoLuongTon(), i.getSoLuong()))
                .toList();
        throwIfShortage(shortages);

        changeStatus(maDon, OrderStatus.PENDING, OrderStatus.APPROVED);
        auditLogService.log(AuditAction.ORDER_APPROVE, ENTITY, maDon, "Duyệt đơn, trừ tồn kho");
        return toDetail(loadDetails(maDon));
    }

    /**
     * BR-13: hủy đơn "Chờ duyệt" (không đổi kho) hoặc "Đã duyệt" (trigger hoàn kho).
     * Đơn đang giao không hủy trực tiếp: hàng đang ở chỗ người giao, dùng "Giao thất bại" khi hàng đã về kho.
     * Đơn đã thanh toán: chuyển sang "Chờ hoàn tiền" để nhân viên xử lý và xác nhận hoàn tiền.
     */
    @Transactional
    public OrderDetailDto cancel(String maDon, String lyDo) {
        Order order = loadDetails(maDon);
        OrderStatus current = order.getTrangThai();
        switch (current) {
            case CANCELLED -> throw new BusinessException(ErrorCode.ORDER_STATUS_CONFLICT,
                    "Đơn hàng đã bị hủy trước đó");
            case SHIPPING -> throw new BusinessException(ErrorCode.ORDER_STATUS_CONFLICT,
                    "Đơn đang giao, không hủy trực tiếp được. Khi hàng đã về kho, hãy dùng \"Giao thất bại\".");
            case COMPLETED -> throw new BusinessException(ErrorCode.ORDER_STATUS_CONFLICT,
                    "Đơn hàng đã giao thành công và lập hóa đơn, không thể hủy");
            default -> {
                // PENDING, APPROVED: được hủy
            }
        }
        PaymentStatus currentPayment = order.getTrangThaiTT();
        PaymentStatus nextPayment = refundIfPaid(currentPayment);
        String reason = lyDo.trim();
        cancelOrder(maDon, current, currentPayment, nextPayment, reason);
        auditLogService.log(AuditAction.ORDER_CANCEL, ENTITY, maDon,
                (current == OrderStatus.APPROVED ? "Hủy đơn đã duyệt, hoàn kho" : "Hủy đơn chờ duyệt")
                        + ": " + reason + refundNote(nextPayment));
        return toDetail(loadDetails(maDon));
    }

    /** Bàn giao vận chuyển: Đã duyệt → Đang giao (nhà sách tự giao, không đổi kho). */
    @Transactional
    public OrderDetailDto ship(String maDon) {
        Order order = loadDetails(maDon);
        if (order.getTrangThai() != OrderStatus.APPROVED) {
            throw new BusinessException(ErrorCode.ORDER_STATUS_CONFLICT,
                    "Chỉ bàn giao vận chuyển cho đơn hàng đã duyệt");
        }
        changeStatus(maDon, OrderStatus.APPROVED, OrderStatus.SHIPPING);
        auditLogService.log(AuditAction.ORDER_SHIP, ENTITY, maDon, "Bàn giao vận chuyển");
        return toDetail(loadDetails(maDon));
    }

    /**
     * Giao thất bại (khách từ chối nhận, không liên lạc được...): gọi khi hàng đã về kho.
     * Đang giao → Đã hủy, trigger hoàn kho. Đơn đã thanh toán chuyển sang "Chờ hoàn tiền"; COD chưa thu nên giữ nguyên.
     */
    @Transactional
    public OrderDetailDto deliveryFailed(String maDon, String lyDo) {
        Order order = loadDetails(maDon);
        if (order.getTrangThai() != OrderStatus.SHIPPING) {
            throw new BusinessException(ErrorCode.ORDER_STATUS_CONFLICT,
                    "Chỉ ghi nhận giao thất bại cho đơn hàng đang giao");
        }
        PaymentStatus currentPayment = order.getTrangThaiTT();
        PaymentStatus nextPayment = refundIfPaid(currentPayment);
        String reason = lyDo.trim();
        cancelOrder(maDon, OrderStatus.SHIPPING, currentPayment, nextPayment, reason);
        auditLogService.log(AuditAction.ORDER_DELIVERY_FAILED, ENTITY, maDon,
                "Giao thất bại: " + reason + ", hoàn kho" + refundNote(nextPayment));
        return toDetail(loadDetails(maDon));
    }

    /** Nhân viên xác nhận đã chuyển khoản hoàn tiền cho đơn đã hủy ở trạng thái "Chờ hoàn tiền". */
    @Transactional
    public OrderDetailDto confirmRefund(String maDon) {
        Order order = loadDetails(maDon);
        if (order.getTrangThai() != OrderStatus.CANCELLED || order.getTrangThaiTT() != PaymentStatus.PENDING_REFUND) {
            throw new BusinessException(ErrorCode.PAYMENT_CONFLICT,
                    "Chỉ xác nhận hoàn tiền cho đơn đã hủy đang ở trạng thái chờ hoàn tiền");
        }
        String tongTien = MoneyUtils.format(pricingService.calculate(order).tongTien());
        if (orderRepository.updateRefundStatus(maDon, OrderStatus.CANCELLED,
                PaymentStatus.PENDING_REFUND, PaymentStatus.REFUNDED) == 0) {
            throw new BusinessException(ErrorCode.PAYMENT_CONFLICT,
                    "Đơn hàng vừa được xử lý bởi người khác, vui lòng tải lại trang");
        }
        auditLogService.log(AuditAction.PAYMENT_REFUND, ENTITY, maDon,
                "Xác nhận đã hoàn tiền " + tongTien + " cho khách hàng");
        return toDetail(loadDetails(maDon));
    }

    /**
     * BR-19: nhân viên xác nhận đã nhận đủ tiền chuyển khoản (đối chiếu sao kê theo nội dung = mã đơn).
     * Đơn đã hủy nhưng khách đã chuyển tiền: ghi nhận tiền và chuyển thẳng sang "Chờ hoàn tiền".
     */
    @Transactional
    public OrderDetailDto confirmPayment(String maDon) {
        Order order = loadDetails(maDon);
        if (order.getPhuongThucTT() != PaymentMethod.BANK_TRANSFER) {
            throw new BusinessException(ErrorCode.PAYMENT_CONFLICT,
                    "Đơn thanh toán khi nhận hàng được ghi nhận thanh toán khi giao thành công");
        }
        if (order.getTrangThaiTT() != PaymentStatus.UNPAID) {
            throw new BusinessException(ErrorCode.PAYMENT_CONFLICT, "Đơn hàng đã được xác nhận thanh toán");
        }
        String tongTien = MoneyUtils.format(pricingService.calculate(order).tongTien());
        if (order.getTrangThai() == OrderStatus.CANCELLED) {
            if (orderRepository.updateRefundStatus(maDon, OrderStatus.CANCELLED,
                    PaymentStatus.UNPAID, PaymentStatus.PENDING_REFUND) == 0) {
                throw new BusinessException(ErrorCode.PAYMENT_CONFLICT,
                        "Đơn hàng vừa được xử lý bởi người khác, vui lòng tải lại trang");
            }
            auditLogService.log(AuditAction.PAYMENT_CONFIRM, ENTITY, maDon,
                    "Xác nhận đã nhận " + tongTien + " chuyển khoản của đơn đã hủy – chuyển sang chờ hoàn tiền");
            return toDetail(loadDetails(maDon));
        }
        if (orderRepository.updatePaymentStatus(maDon, PaymentStatus.UNPAID, PaymentStatus.PAID,
                OrderStatus.CANCELLED) == 0) {
            throw new BusinessException(ErrorCode.PAYMENT_CONFLICT,
                    "Đơn hàng vừa được xử lý bởi người khác, vui lòng tải lại trang");
        }
        auditLogService.log(AuditAction.PAYMENT_CONFIRM, ENTITY, maDon, "Xác nhận đã nhận " + tongTien + " chuyển khoản");
        return toDetail(loadDetails(maDon));
    }

    // ===================== Hàm dùng chung =====================

    /** BR-18: chép địa chỉ giao vào đơn – từ sổ địa chỉ (maDC) hoặc địa chỉ nhập mới (giaoHang). */
    private void applyDelivery(String maTK, CreateOrderRequest request, Order order) {
        if (StringUtils.hasText(request.maDC())) {
            Address address = profileService.findOwnedAddress(maTK, request.maDC());
            order.setTenNguoiNhan(address.getTenNguoiNhan());
            order.setSdtNguoiNhan(address.getSoDienThoai());
            order.setDiaChiGiao(address.getDiaChiDayDu());
            return;
        }
        AddressRequest manual = request.giaoHang();
        if (manual == null) {
            throw new BusinessException(ErrorCode.ADDRESS_REQUIRED);
        }
        order.setTenNguoiNhan(manual.tenNguoiNhan().trim());
        order.setSdtNguoiNhan(manual.soDienThoai().trim());
        order.setDiaChiGiao(manual.diaChiDayDu());
        if (Boolean.TRUE.equals(request.luuDiaChi())) {
            profileService.saveFromCheckout(maTK, manual);
        }
    }

    /** Hủy đơn đã thanh toán thì chuyển sang "Chờ hoàn tiền", các trường hợp khác giữ nguyên. */
    private static PaymentStatus refundIfPaid(PaymentStatus current) {
        return current == PaymentStatus.PAID ? PaymentStatus.PENDING_REFUND : current;
    }

    private static String refundNote(PaymentStatus next) {
        return next == PaymentStatus.PENDING_REFUND ? " – chuyển sang chờ hoàn tiền cho khách" : "";
    }

    private void changeStatus(String maDon, OrderStatus from, OrderStatus to) {
        if (orderRepository.updateStatus(maDon, from, to) == 0) {
            throw new BusinessException(ErrorCode.ORDER_STATUS_CONFLICT,
                    "Đơn hàng vừa được xử lý bởi người khác, vui lòng tải lại trang");
        }
    }

    private void cancelOrder(String maDon, OrderStatus fromStatus, PaymentStatus fromPayment,
                             PaymentStatus toPayment, String lyDo) {
        if (orderRepository.cancelOrder(maDon, fromStatus, fromPayment, OrderStatus.CANCELLED, toPayment, lyDo) == 0) {
            throw new BusinessException(ErrorCode.ORDER_STATUS_CONFLICT,
                    "Đơn hàng vừa được xử lý bởi người khác, vui lòng tải lại trang");
        }
    }

    private void throwIfShortage(List<StockShortage> shortages) {
        if (!shortages.isEmpty()) {
            String names = shortages.stream()
                    .map(s -> s.tenSach() + " (còn " + s.ton() + ", đặt " + s.dat() + ")")
                    .collect(Collectors.joining(", "));
            throw new BusinessException(ErrorCode.OUT_OF_STOCK, "Không đủ hàng: " + names, shortages);
        }
    }

    private Order loadDetails(String maDon) {
        return orderRepository.findWithDetailsByMaDon(maDon)
                .orElseThrow(() -> new ResourceNotFoundException("đơn hàng", maDon));
    }

    private Order loadOwned(String maTK, String maDon) {
        Order order = loadDetails(maDon);
        if (!order.getUser().getMaTK().equals(maTK)) {
            // Không tiết lộ đơn của người khác
            throw new ResourceNotFoundException("đơn hàng", maDon);
        }
        return order;
    }

    private OrderDetailDto toDetail(Order order) {
        String maHoaDon = invoiceRepository.findByOrderMaDon(order.getMaDon())
                .map(Invoice::getMaHoaDon)
                .orElse(null);
        return OrderMapper.toDetail(order, pricingService.calculate(order), maHoaDon);
    }

    private Map<String, String> invoiceIdsOf(List<Order> orders) {
        if (orders.isEmpty()) {
            return Map.of();
        }
        return invoiceRepository.findByOrderMaDonIn(orders.stream().map(Order::getMaDon).toList()).stream()
                .collect(Collectors.toMap(i -> i.getOrder().getMaDon(), Invoice::getMaHoaDon));
    }
}
