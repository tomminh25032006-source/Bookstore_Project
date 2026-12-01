package com.bookstore.modules.invoice.mapper;

import com.bookstore.modules.invoice.dto.InvoiceDtos.InvoiceDetailDto;
import com.bookstore.modules.invoice.dto.InvoiceDtos.InvoiceDto;
import com.bookstore.modules.invoice.entity.Invoice;
import com.bookstore.modules.order.dto.OrderDtos.OrderDetailDto;
import com.bookstore.modules.user.entity.User;
import org.springframework.util.StringUtils;

public final class InvoiceMapper {

    private InvoiceMapper() {
    }

    public static InvoiceDto toDto(Invoice i) {
        return new InvoiceDto(i.getMaHoaDon(), i.getOrder().getMaDon(), i.getOrder().getUser().getTenDangNhap(),
                staffDisplayName(i.getNhanVien()), i.getTongTien(), i.getNgayLap(), i.getOrder().getPhuongThucTT());
    }

    public static InvoiceDetailDto toDetail(Invoice i, OrderDetailDto order) {
        return new InvoiceDetailDto(i.getMaHoaDon(), i.getNgayLap(), staffDisplayName(i.getNhanVien()),
                i.getTongTien(), order);
    }

    private static String staffDisplayName(User staff) {
        if (staff == null) {
            return null;
        }
        return StringUtils.hasText(staff.getHoTen()) ? staff.getHoTen() : staff.getTenDangNhap();
    }
}
