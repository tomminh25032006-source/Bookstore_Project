package com.bookstore.modules.book.controller;

import com.bookstore.common.response.ApiResponse;
import com.bookstore.common.response.PageResponse;
import com.bookstore.modules.book.dto.BookDtos.BookDto;
import com.bookstore.modules.book.dto.BookDtos.BookFilter;
import com.bookstore.modules.book.dto.BookDtos.BookRequest;
import com.bookstore.modules.book.service.BookService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.data.web.PageableDefault;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import java.math.BigDecimal;
import java.util.List;

/** GET: công khai (khách tra cứu). POST/PUT/DELETE: chỉ Nhân viên bán hàng (xem SecurityConfig). */
@RestController
@RequestMapping("/api/books")
@RequiredArgsConstructor
public class BookController {

    private final BookService bookService;

    @GetMapping
    public ApiResponse<PageResponse<BookDto>> search(
            @RequestParam(required = false) String keyword,
            @RequestParam(required = false) String theLoai,
            @RequestParam(required = false) BigDecimal minPrice,
            @RequestParam(required = false) BigDecimal maxPrice,
            @RequestParam(required = false) Boolean conHang,
            @PageableDefault(size = 12, sort = "maSach", direction = Sort.Direction.ASC) Pageable pageable) {
        BookFilter filter = new BookFilter(keyword, theLoai, minPrice, maxPrice, conHang);
        return ApiResponse.ok(bookService.search(filter, pageable));
    }

    @GetMapping("/categories")
    public ApiResponse<List<String>> categories() {
        return ApiResponse.ok(bookService.categories());
    }

    @GetMapping("/{maSach}")
    public ApiResponse<BookDto> get(@PathVariable String maSach) {
        return ApiResponse.ok(bookService.get(maSach));
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public ApiResponse<BookDto> create(@Valid @RequestBody BookRequest request) {
        return ApiResponse.ok(bookService.create(request), "Đã thêm sách");
    }

    @PutMapping("/{maSach}")
    public ApiResponse<BookDto> update(@PathVariable String maSach, @Valid @RequestBody BookRequest request) {
        return ApiResponse.ok(bookService.update(maSach, request), "Đã cập nhật sách");
    }

    @DeleteMapping("/{maSach}")
    public ApiResponse<Void> delete(@PathVariable String maSach) {
        bookService.delete(maSach);
        return ApiResponse.ok(null, "Đã xóa sách");
    }
}
