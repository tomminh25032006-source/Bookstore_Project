package com.bookstore.modules.invoice.mapper;

import com.bookstore.modules.invoice.dto.InvoiceDtos.InvoiceDetailDto;
import com.bookstore.modules.invoice.dto.InvoiceDtos.InvoiceDto;
import com.bookstore.modules.invoice.entity.Invoice;
import com.bookstore.modules.order.dto.OrderDtos.OrderDetailDto;

public final class InvoiceMapper {

    private InvoiceMapper() {
    }

    public static InvoiceDto toDto(Invoice i) {
        return new InvoiceDto(i.getMaHoaDon(), i.getOrder().getMaDon(), i.getOrder().getUser().getTenDangNhap(),
                i.getTongTien(), i.getTienKhachDua(), i.getTienThoi(), i.getNgayLap(), i.getOrder().getPhuongThucTT());
    }

    public static InvoiceDetailDto toDetail(Invoice i, OrderDetailDto order) {
        return new InvoiceDetailDto(i.getMaHoaDon(), i.getNgayLap(), i.getTongTien(), i.getTienKhachDua(),
                i.getTienThoi(), order);
    }
}
