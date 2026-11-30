package com.bookstore.modules.book.service;

import com.bookstore.common.enums.AuditAction;
import com.bookstore.common.exception.BusinessException;
import com.bookstore.common.exception.ErrorCode;
import com.bookstore.common.exception.ResourceNotFoundException;
import com.bookstore.common.util.MoneyUtils;
import com.bookstore.common.response.PageResponse;
import com.bookstore.modules.audit.service.AuditLogService;
import com.bookstore.modules.book.dto.BookDtos.BookDto;
import com.bookstore.modules.book.dto.BookDtos.BookFilter;
import com.bookstore.modules.book.dto.BookDtos.BookRequest;
import com.bookstore.modules.book.entity.Book;
import com.bookstore.modules.book.mapper.BookMapper;
import com.bookstore.modules.book.repository.BookRepository;
import com.bookstore.modules.book.repository.BookSpecifications;
import com.bookstore.modules.order.repository.OrderItemRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.List;

@Service
@RequiredArgsConstructor
public class BookService {

    private static final String BOOK = "Sách";

    private final BookRepository bookRepository;
    private final OrderItemRepository orderItemRepository;
    private final AuditLogService auditLogService;

    @Transactional(readOnly = true)
    public PageResponse<BookDto> search(BookFilter filter, Pageable pageable) {
        if (filter.minPrice() != null && filter.maxPrice() != null
                && filter.minPrice().compareTo(filter.maxPrice()) > 0) {
            throw new BusinessException(ErrorCode.VALIDATION_ERROR, "Giá thấp nhất phải nhỏ hơn hoặc bằng giá cao nhất");
        }
        return PageResponse.from(bookRepository.findAll(BookSpecifications.filter(filter), pageable),
                BookMapper::toDto);
    }

    @Transactional(readOnly = true)
    public BookDto get(String maSach) {
        return BookMapper.toDto(find(maSach));
    }

    @Transactional(readOnly = true)
    public List<String> categories() {
        return bookRepository.findAllCategories();
    }

    @Transactional(readOnly = true)
    public List<BookDto> lowStock(int threshold) {
        return bookRepository.findBySoLuongTonLessThanEqualOrderBySoLuongTonAscMaSachAsc(threshold).stream()
                .map(BookMapper::toDto)
                .toList();
    }

    @Transactional
    public BookDto create(BookRequest request) {
        String maSach = request.maSach().trim().toUpperCase();
        if (bookRepository.existsById(maSach)) {
            throw new BusinessException(ErrorCode.BOOK_ID_EXISTS);
        }
        Book book = new Book();
        book.setMaSach(maSach);
        BookMapper.apply(request, book);
        bookRepository.save(book);
        auditLogService.log(AuditAction.BOOK_CREATE, BOOK, maSach,
                "Thêm sách " + book.getTenSach() + ", tồn " + book.getSoLuongTon());
        return BookMapper.toDto(book);
    }

    @Transactional
    public BookDto update(String maSach, BookRequest request) {
        Book book = find(maSach);
        int oldStock = book.getSoLuongTon();
        BigDecimal oldPrice = book.getGiaBia();
        BookMapper.apply(request, book);
        StringBuilder change = new StringBuilder("Sửa sách " + book.getTenSach());
        if (oldStock != book.getSoLuongTon()) {
            change.append(", tồn ").append(oldStock).append(" → ").append(book.getSoLuongTon());
        }
        if (oldPrice.compareTo(book.getGiaBia()) != 0) {
            change.append(", giá ").append(MoneyUtils.format(oldPrice)).append(" → ").append(MoneyUtils.format(book.getGiaBia()));
        }
        auditLogService.log(AuditAction.BOOK_UPDATE, BOOK, maSach, change.toString());
        return BookMapper.toDto(book);
    }

    /** BR-07: không xóa sách đã xuất hiện trong đơn hàng. */
    @Transactional
    public void delete(String maSach) {
        Book book = find(maSach);
        if (orderItemRepository.existsByIdMaSach(maSach)) {
            throw new BusinessException(ErrorCode.BOOK_IN_USE);
        }
        bookRepository.delete(book);
        auditLogService.log(AuditAction.BOOK_DELETE, BOOK, maSach, "Xóa sách " + book.getTenSach());
    }

    private Book find(String maSach) {
        return bookRepository.findById(maSach).orElseThrow(() -> new ResourceNotFoundException("sách", maSach));
    }
}
