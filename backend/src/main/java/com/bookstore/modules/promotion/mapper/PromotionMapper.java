package com.bookstore.modules.promotion.mapper;

import com.bookstore.modules.promotion.dto.PromotionDtos.PromotionDto;
import com.bookstore.modules.promotion.entity.Promotion;

import java.time.LocalDate;

public final class PromotionMapper {

    private PromotionMapper() {
    }

    public static PromotionDto toDto(Promotion p) {
        return new PromotionDto(p.getMaKM(), p.getPhanTramGiam(), p.getNgayHetHan(), p.isValidOn(LocalDate.now()));
    }
}
