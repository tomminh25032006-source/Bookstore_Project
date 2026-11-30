package com.bookstore.modules.book.mapper;

import com.bookstore.modules.book.dto.BookDtos.BookDto;
import com.bookstore.modules.book.dto.BookDtos.BookRequest;
import com.bookstore.modules.book.entity.Book;
import org.springframework.util.StringUtils;

public final class BookMapper {

    private BookMapper() {
    }

    public static BookDto toDto(Book b) {
        return new BookDto(b.getMaSach(), b.getTenSach(), b.getTheLoai(), b.getTacGia(), b.getNhaXuatBan(),
                b.getGiaBia(), b.getSoLuongTon(), b.getAnhBia());
    }

    /** Ghi các trường (trừ mã sách) từ request vào entity. */
    public static void apply(BookRequest r, Book b) {
        b.setTenSach(r.tenSach().trim());
        b.setTheLoai(r.theLoai().trim());
        b.setTacGia(r.tacGia().trim());
        b.setNhaXuatBan(StringUtils.hasText(r.nhaXuatBan()) ? r.nhaXuatBan().trim() : null);
        b.setGiaBia(r.giaBia());
        b.setSoLuongTon(r.soLuongTon());
        b.setAnhBia(StringUtils.hasText(r.anhBia()) ? r.anhBia().trim() : null);
    }
}
