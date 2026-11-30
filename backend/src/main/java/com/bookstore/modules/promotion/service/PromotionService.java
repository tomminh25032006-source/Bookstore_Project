package com.bookstore.modules.promotion.service;

import com.bookstore.common.enums.AuditAction;
import com.bookstore.common.exception.BusinessException;
import com.bookstore.common.exception.ErrorCode;
import com.bookstore.common.exception.ResourceNotFoundException;
import com.bookstore.modules.audit.service.AuditLogService;
import com.bookstore.modules.order.repository.OrderRepository;
import com.bookstore.modules.promotion.dto.PromotionDtos.PromotionDto;
import com.bookstore.modules.promotion.dto.PromotionDtos.PromotionRequest;
import com.bookstore.modules.promotion.entity.Promotion;
import com.bookstore.modules.promotion.mapper.PromotionMapper;
import com.bookstore.modules.promotion.repository.PromotionRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.List;

@Service
@RequiredArgsConstructor
public class PromotionService {

    private static final String PROMOTION = "Khuyến mãi";

    private final PromotionRepository promotionRepository;
    private final OrderRepository orderRepository;
    private final AuditLogService auditLogService;

    /** BR-11: trả về mã khuyến mãi nếu tồn tại và còn hạn, ngược lại báo PROMOTION_INVALID. */
    @Transactional(readOnly = true)
    public Promotion requireValid(String maKM) {
        return promotionRepository.findById(maKM.trim().toUpperCase())
                .filter(p -> p.isValidOn(LocalDate.now()))
                .orElseThrow(() -> new BusinessException(ErrorCode.PROMOTION_INVALID));
    }

    @Transactional(readOnly = true)
    public PromotionDto validate(String maKM) {
        return PromotionMapper.toDto(requireValid(maKM));
    }

    @Transactional(readOnly = true)
    public List<PromotionDto> list(boolean onlyValid) {
        List<Promotion> promotions = onlyValid
                ? promotionRepository.findByNgayHetHanGreaterThanEqualOrderByNgayHetHanAsc(LocalDate.now())
                : promotionRepository.findAllByOrderByNgayHetHanDesc();
        return promotions.stream().map(PromotionMapper::toDto).toList();
    }

    @Transactional
    public PromotionDto create(PromotionRequest request) {
        String maKM = request.maKM().trim().toUpperCase();
        if (promotionRepository.existsById(maKM)) {
            throw new BusinessException(ErrorCode.PROMOTION_ID_EXISTS);
        }
        Promotion promotion = new Promotion();
        promotion.setMaKM(maKM);
        promotion.setPhanTramGiam(request.phanTramGiam());
        promotion.setNgayHetHan(request.ngayHetHan());
        promotionRepository.save(promotion);
        auditLogService.log(AuditAction.PROMOTION_CREATE, PROMOTION, maKM, describe(promotion));
        return PromotionMapper.toDto(promotion);
    }

    @Transactional
    public PromotionDto update(String maKM, PromotionRequest request) {
        Promotion promotion = find(maKM);
        promotion.setPhanTramGiam(request.phanTramGiam());
        promotion.setNgayHetHan(request.ngayHetHan());
        auditLogService.log(AuditAction.PROMOTION_UPDATE, PROMOTION, maKM, describe(promotion));
        return PromotionMapper.toDto(promotion);
    }

    private static String describe(Promotion p) {
        return "Giảm " + p.getPhanTramGiam().stripTrailingZeros().toPlainString() + "%, hết hạn " + p.getNgayHetHan();
    }

    @Transactional
    public void delete(String maKM) {
        Promotion promotion = find(maKM);
        if (orderRepository.existsByKhuyenMaiMaKM(maKM)) {
            throw new BusinessException(ErrorCode.PROMOTION_IN_USE);
        }
        promotionRepository.delete(promotion);
        auditLogService.log(AuditAction.PROMOTION_DELETE, PROMOTION, maKM, "Xóa mã khuyến mãi");
    }

    private Promotion find(String maKM) {
        return promotionRepository.findById(maKM)
                .orElseThrow(() -> new ResourceNotFoundException("mã khuyến mãi", maKM));
    }
}
