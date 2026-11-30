package com.bookstore.modules.book.dto;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Digits;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

import java.math.BigDecimal;

public final class BookDtos {

    private BookDtos() {
    }

    public record BookDto(String maSach, String tenSach, String theLoai, String tacGia, String nhaXuatBan,
                          BigDecimal giaBia, Integer soLuongTon, String anhBia) {
    }

    public record BookFilter(String keyword, String theLoai, BigDecimal minPrice, BigDecimal maxPrice,
                             Boolean conHang) {
    }

    /** Dùng cho cả thêm và sửa (khi sửa, maSach lấy từ đường dẫn). */
    public record BookRequest(
            @NotBlank(message = "Vui lòng nhập mã sách")
            @Size(max = 10, message = "Mã sách tối đa 10 ký tự")
            @Pattern(regexp = "^[A-Za-z0-9-]+$", message = "Mã sách chỉ gồm chữ không dấu, số và dấu gạch ngang")
            String maSach,

            @NotBlank(message = "Vui lòng nhập tên sách")
            @Size(max = 200, message = "Tên sách tối đa 200 ký tự")
            String tenSach,

            @NotBlank(message = "Vui lòng nhập thể loại")
            @Size(max = 100, message = "Thể loại tối đa 100 ký tự")
            String theLoai,

            @NotBlank(message = "Vui lòng nhập tác giả")
            @Size(max = 100, message = "Tác giả tối đa 100 ký tự")
            String tacGia,

            @Size(max = 100, message = "Nhà xuất bản tối đa 100 ký tự")
            String nhaXuatBan,

            @NotNull(message = "Vui lòng nhập giá bìa")
            @DecimalMin(value = "0", message = "Giá bìa không được âm")
            @Digits(integer = 18, fraction = 0, message = "Giá bìa phải là số nguyên (VNĐ)")
            BigDecimal giaBia,

            @NotNull(message = "Vui lòng nhập số lượng tồn")
            @Min(value = 0, message = "Số lượng tồn không được âm")
            Integer soLuongTon,

            @Size(max = 500, message = "Đường dẫn ảnh bìa tối đa 500 ký tự")
            @Pattern(regexp = "^$|^(/|https?://).+", message = "Ảnh bìa phải là đường dẫn bắt đầu bằng / hoặc http(s)://")
            String anhBia
    ) {
    }
}
