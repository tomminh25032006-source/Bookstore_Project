package com.bookstore.modules.audit.service;

import com.bookstore.common.enums.AuditAction;
import com.bookstore.modules.audit.entity.AuditLog;
import com.bookstore.modules.audit.repository.AuditLogRepository;
import com.bookstore.security.UserPrincipal;
import jakarta.servlet.http.HttpServletRequest;
import lombok.extern.slf4j.Slf4j;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.PlatformTransactionManager;
import org.springframework.transaction.TransactionDefinition;
import org.springframework.transaction.support.TransactionSynchronization;
import org.springframework.transaction.support.TransactionSynchronizationManager;
import org.springframework.transaction.support.TransactionTemplate;
import org.springframework.util.StringUtils;
import org.springframework.web.context.request.RequestContextHolder;
import org.springframework.web.context.request.ServletRequestAttributes;

import java.time.LocalDateTime;

/**
 * Ghi nhật ký hệ thống (bảng NHAT_KY_HE_THONG).
 * <ul>
 *   <li>{@link #log} / {@link #logAs}: ghi SAU KHI transaction nghiệp vụ commit thành công –
 *       nghiệp vụ lỗi (rollback) thì không có log sai, và không bị khóa chờ bản ghi chưa commit.</li>
 *   <li>{@link #logNow}: ghi ngay trong transaction riêng – dùng cho đăng nhập thất bại,
 *       vì luồng chính ném lỗi và rollback.</li>
 * </ul>
 * Lỗi ghi log không bao giờ làm hỏng nghiệp vụ chính (chỉ cảnh báo ra console).
 */
@Slf4j
@Service
public class AuditLogService {

    private static final int MAX_CONTENT = 500;

    private final AuditLogRepository auditLogRepository;
    private final TransactionTemplate requiresNew;

    public AuditLogService(AuditLogRepository auditLogRepository, PlatformTransactionManager transactionManager) {
        this.auditLogRepository = auditLogRepository;
        this.requiresNew = new TransactionTemplate(transactionManager);
        this.requiresNew.setPropagationBehavior(TransactionDefinition.PROPAGATION_REQUIRES_NEW);
    }

    /** Ghi log cho người đang đăng nhập. */
    public void log(AuditAction action, String doiTuong, String maDoiTuong, String noiDung) {
        UserPrincipal actor = currentUser();
        afterCommit(build(actor == null ? null : actor.getMaTK(), actor == null ? null : actor.getUsername(),
                action, doiTuong, maDoiTuong, noiDung));
    }

    /** Ghi log khi chưa có người đăng nhập trong SecurityContext (đăng nhập thành công, đăng ký). */
    public void logAs(String maTK, String tenDangNhap, AuditAction action, String doiTuong, String maDoiTuong,
                      String noiDung) {
        afterCommit(build(maTK, tenDangNhap, action, doiTuong, maDoiTuong, noiDung));
    }

    /** Ghi ngay, không phụ thuộc transaction hiện tại (đăng nhập thất bại). */
    public void logNow(String maTK, String tenDangNhap, AuditAction action, String doiTuong, String maDoiTuong,
                       String noiDung) {
        save(build(maTK, tenDangNhap, action, doiTuong, maDoiTuong, noiDung));
    }

    private void afterCommit(AuditLog entry) {
        if (TransactionSynchronizationManager.isSynchronizationActive()) {
            TransactionSynchronizationManager.registerSynchronization(new TransactionSynchronization() {
                @Override
                public void afterCommit() {
                    save(entry);
                }
            });
        } else {
            save(entry);
        }
    }

    private void save(AuditLog entry) {
        try {
            requiresNew.executeWithoutResult(status -> auditLogRepository.save(entry));
        } catch (RuntimeException ex) {
            log.warn("Không ghi được nhật ký {}: {}", entry.getHanhDong(), ex.getMessage());
        }
    }

    /** Lấy thời gian và IP ngay lúc thao tác (không phải lúc commit). */
    private AuditLog build(String maTK, String tenDangNhap, AuditAction action, String doiTuong, String maDoiTuong,
                           String noiDung) {
        AuditLog entry = new AuditLog();
        entry.setMaTK(maTK);
        entry.setTenDangNhap(truncate(tenDangNhap, 50));
        entry.setHanhDong(action);
        entry.setDoiTuong(doiTuong);
        entry.setMaDoiTuong(truncate(maDoiTuong, 20));
        entry.setNoiDung(truncate(noiDung, MAX_CONTENT));
        entry.setDiaChiIP(clientIp());
        entry.setThoiGian(LocalDateTime.now());
        return entry;
    }

    private UserPrincipal currentUser() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        return auth != null && auth.getPrincipal() instanceof UserPrincipal p ? p : null;
    }

    private String clientIp() {
        if (!(RequestContextHolder.getRequestAttributes() instanceof ServletRequestAttributes attrs)) {
            return null;
        }
        HttpServletRequest request = attrs.getRequest();
        String forwarded = request.getHeader("X-Forwarded-For");
        String ip = StringUtils.hasText(forwarded) ? forwarded.split(",")[0].trim() : request.getRemoteAddr();
        return truncate(ip, 45);
    }

    private static String truncate(String value, int max) {
        return value == null || value.length() <= max ? value : value.substring(0, max);
    }
}
