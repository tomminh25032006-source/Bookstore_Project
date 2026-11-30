package com.bookstore.modules.promotion.controller;

import com.bookstore.common.response.ApiResponse;
import com.bookstore.modules.promotion.dto.PromotionDtos.PromotionDto;
import com.bookstore.modules.promotion.dto.PromotionDtos.PromotionRequest;
import com.bookstore.modules.promotion.service.PromotionService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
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

import java.util.List;

@RestController
@RequestMapping("/api/staff/promotions")
@RequiredArgsConstructor
public class StaffPromotionController {

    private final PromotionService promotionService;

    @GetMapping
    public ApiResponse<List<PromotionDto>> list(@RequestParam(defaultValue = "false") boolean conHan) {
        return ApiResponse.ok(promotionService.list(conHan));
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public ApiResponse<PromotionDto> create(@Valid @RequestBody PromotionRequest request) {
        return ApiResponse.ok(promotionService.create(request), "Đã thêm mã khuyến mãi");
    }

    @PutMapping("/{maKM}")
    public ApiResponse<PromotionDto> update(@PathVariable String maKM, @Valid @RequestBody PromotionRequest request) {
        return ApiResponse.ok(promotionService.update(maKM, request), "Đã cập nhật mã khuyến mãi");
    }

    @DeleteMapping("/{maKM}")
    public ApiResponse<Void> delete(@PathVariable String maKM) {
        promotionService.delete(maKM);
        return ApiResponse.ok(null, "Đã xóa mã khuyến mãi");
    }
}
