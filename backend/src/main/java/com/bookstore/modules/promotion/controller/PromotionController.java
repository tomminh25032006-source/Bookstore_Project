package com.bookstore.modules.promotion.controller;

import com.bookstore.common.response.ApiResponse;
import com.bookstore.modules.promotion.dto.PromotionDtos.PromotionDto;
import com.bookstore.modules.promotion.dto.PromotionDtos.ValidatePromotionRequest;
import com.bookstore.modules.promotion.service.PromotionService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/promotions")
@RequiredArgsConstructor
public class PromotionController {

    private final PromotionService promotionService;

    @PostMapping("/validate")
    public ApiResponse<PromotionDto> validate(@Valid @RequestBody ValidatePromotionRequest request) {
        return ApiResponse.ok(promotionService.validate(request.maKM()), "Mã khuyến mãi hợp lệ");
    }
}
