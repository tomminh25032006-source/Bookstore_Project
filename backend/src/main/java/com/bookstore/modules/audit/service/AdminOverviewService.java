package com.bookstore.modules.audit.service;

import com.bookstore.common.enums.AccountStatus;
import com.bookstore.common.enums.AuditAction;
import com.bookstore.common.enums.Role;
import com.bookstore.common.response.PageResponse;
import com.bookstore.modules.audit.dto.AuditDtos.AdminOverviewDto;
import com.bookstore.modules.audit.dto.AuditDtos.AuditLogDto;
import com.bookstore.modules.audit.entity.AuditLog;
import com.bookstore.modules.audit.repository.AuditLogRepository;
import com.bookstore.modules.user.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.LinkedHashMap;
import java.util.Map;

@Service
@RequiredArgsConstructor
public class AdminOverviewService {

    private final AuditLogRepository auditLogRepository;
    private final UserRepository userRepository;

    @Transactional(readOnly = true)
    public PageResponse<AuditLogDto> searchLogs(String keyword, AuditAction hanhDong, LocalDate from, LocalDate to,
                                                Pageable pageable) {
        return PageResponse.from(
                auditLogRepository.findAll(AuditLogRepository.filter(keyword, hanhDong, from, to), pageable),
                AdminOverviewService::toDto);
    }

    @Transactional(readOnly = true)
    public AdminOverviewDto overview() {
        LocalDateTime startOfToday = LocalDate.now().atStartOfDay();
        Map<String, Long> byRole = new LinkedHashMap<>();
        for (Role role : Role.values()) {
            byRole.put(role.name(), userRepository.countByVaiTro(role));
        }
        return new AdminOverviewDto(
                userRepository.count(),
                byRole,
                userRepository.countByTrangThaiTK(AccountStatus.LOCKED),
                auditLogRepository.countByThoiGianGreaterThanEqual(startOfToday),
                auditLogRepository.countByHanhDongAndThoiGianGreaterThanEqual(AuditAction.LOGIN_FAILED, startOfToday),
                auditLogRepository.findTop10ByOrderByThoiGianDescMaLogDesc().stream()
                        .map(AdminOverviewService::toDto)
                        .toList());
    }

    private static AuditLogDto toDto(AuditLog l) {
        return new AuditLogDto(l.getMaLog(), l.getMaTK(), l.getTenDangNhap(), l.getHanhDong(), l.getDoiTuong(),
                l.getMaDoiTuong(), l.getNoiDung(), l.getDiaChiIP(), l.getThoiGian());
    }
}
