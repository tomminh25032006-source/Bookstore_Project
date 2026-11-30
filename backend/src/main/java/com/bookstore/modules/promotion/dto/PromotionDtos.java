package com.bookstore.modules.promotion.dto;

import jakarta.validation.constraints.DecimalMax;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

import java.math.BigDecimal;
import java.time.LocalDate;

public final class PromotionDtos {

    private PromotionDtos() {
    }

    public record PromotionDto(String maKM, BigDecimal phanTramGiam, LocalDate ngayHetHan, boolean conHan) {
    }

    public record ValidatePromotionRequest(@NotBlank(message = "Vui lòng nhập mã khuyến mãi") String maKM) {
    }

    /** Dùng cho cả thêm và sửa (khi sửa, maKM lấy từ đường dẫn). */
    public record PromotionRequest(
            @NotBlank(message = "Vui lòng nhập mã khuyến mãi")
            @Size(max = 10, message = "Mã khuyến mãi tối đa 10 ký tự")
            @Pattern(regexp = "^[A-Za-z0-9]+$", message = "Mã khuyến mãi chỉ gồm chữ không dấu và số")
            String maKM,

            @NotNull(message = "Vui lòng nhập phần trăm giảm")
            @DecimalMin(value = "0", inclusive = false, message = "Phần trăm giảm phải lớn hơn 0")
            @DecimalMax(value = "100", message = "Phần trăm giảm tối đa 100")
            BigDecimal phanTramGiam,

            @NotNull(message = "Vui lòng chọn ngày hết hạn")
            LocalDate ngayHetHan
    ) {
    }
}
