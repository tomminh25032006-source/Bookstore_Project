package com.bookstore.modules.user.service;

import com.bookstore.common.enums.AccountStatus;
import com.bookstore.common.enums.AuditAction;
import com.bookstore.common.enums.Role;
import com.bookstore.common.exception.BusinessException;
import com.bookstore.common.exception.ErrorCode;
import com.bookstore.common.exception.ResourceNotFoundException;
import com.bookstore.common.response.PageResponse;
import com.bookstore.common.util.IdGenerator;
import com.bookstore.modules.audit.service.AuditLogService;
import com.bookstore.modules.user.dto.UserDtos.CreateUserRequest;
import com.bookstore.modules.user.dto.UserDtos.UpdateUserRequest;
import com.bookstore.modules.user.dto.UserDtos.UserDto;
import com.bookstore.modules.user.entity.User;
import com.bookstore.modules.user.mapper.UserMapper;
import com.bookstore.modules.user.repository.UserRepository;
import com.bookstore.modules.user.repository.UserSpecifications;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Pageable;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/**
 * Admin quản lý tài khoản. Tài khoản không bị xóa hẳn mà chỉ khóa / mở khóa,
 * để giữ nguyên lịch sử đơn hàng và hóa đơn liên quan. Mọi thao tác đều ghi nhật ký.
 */
@Service
@RequiredArgsConstructor
public class UserService {

    private static final String ACCOUNT = "Tài khoản";

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final IdGenerator idGenerator;
    private final AuditLogService auditLogService;

    @Transactional(readOnly = true)
    public PageResponse<UserDto> search(String keyword, Role vaiTro, AccountStatus trangThai, Pageable pageable) {
        return PageResponse.from(
                userRepository.findAll(UserSpecifications.filter(keyword, vaiTro, trangThai), pageable),
                UserMapper::toDto);
    }

    @Transactional(readOnly = true)
    public UserDto get(String maTK) {
        return UserMapper.toDto(find(maTK));
    }

    @Transactional
    public UserDto create(CreateUserRequest request) {
        String username = request.tenDangNhap().trim();
        if (userRepository.existsByTenDangNhap(username)) {
            throw new BusinessException(ErrorCode.USERNAME_EXISTS);
        }
        User user = User.builder()
                .maTK(idGenerator.nextUserId())
                .tenDangNhap(username)
                .matKhau(passwordEncoder.encode(request.matKhau()))
                .vaiTro(request.vaiTro())
                .trangThaiTK(AccountStatus.ACTIVE)
                .build();
        userRepository.save(user);
        auditLogService.log(AuditAction.USER_CREATE, ACCOUNT, user.getMaTK(),
                "Tạo tài khoản " + username + " – " + request.vaiTro().getDbValue());
        return UserMapper.toDto(user);
    }

    @Transactional
    public UserDto update(String currentMaTK, String maTK, UpdateUserRequest request) {
        User user = find(maTK);
        String username = request.tenDangNhap().trim();
        if (userRepository.existsByTenDangNhapAndMaTKNot(username, maTK)) {
            throw new BusinessException(ErrorCode.USERNAME_EXISTS);
        }
        String oldUsername = user.getTenDangNhap();
        Role oldRole = user.getVaiTro();
        applyRole(currentMaTK, user, request.vaiTro());
        user.setTenDangNhap(username);
        auditLogService.log(AuditAction.USER_UPDATE, ACCOUNT, maTK,
                describeChange("Tên đăng nhập", oldUsername, username)
                        + describeChange("Vai trò", oldRole.getDbValue(), request.vaiTro().getDbValue()));
        return UserMapper.toDto(user);
    }

    @Transactional
    public UserDto changeRole(String currentMaTK, String maTK, Role vaiTro) {
        User user = find(maTK);
        Role oldRole = user.getVaiTro();
        applyRole(currentMaTK, user, vaiTro);
        auditLogService.log(AuditAction.USER_ROLE_CHANGE, ACCOUNT, maTK,
                user.getTenDangNhap() + ": " + oldRole.getDbValue() + " → " + vaiTro.getDbValue());
        return UserMapper.toDto(user);
    }

    @Transactional
    public void resetPassword(String maTK, String matKhauMoi) {
        User user = find(maTK);
        user.setMatKhau(passwordEncoder.encode(matKhauMoi));
        auditLogService.log(AuditAction.USER_RESET_PASSWORD, ACCOUNT, maTK, "Đặt lại mật khẩu cho " + user.getTenDangNhap());
    }

    @Transactional
    public UserDto lock(String currentMaTK, String maTK) {
        if (currentMaTK.equals(maTK)) {
            throw new BusinessException(ErrorCode.SELF_ACTION_FORBIDDEN, "Không thể tự khóa tài khoản của chính mình");
        }
        User user = find(maTK);
        if (user.getTrangThaiTK() == AccountStatus.LOCKED) {
            return UserMapper.toDto(user);
        }
        ensureNotLastActiveAdmin(user);
        user.setTrangThaiTK(AccountStatus.LOCKED);
        auditLogService.log(AuditAction.USER_LOCK, ACCOUNT, maTK, "Khóa tài khoản " + user.getTenDangNhap());
        return UserMapper.toDto(user);
    }

    @Transactional
    public UserDto unlock(String maTK) {
        User user = find(maTK);
        if (user.getTrangThaiTK() == AccountStatus.LOCKED) {
            user.setTrangThaiTK(AccountStatus.ACTIVE);
            auditLogService.log(AuditAction.USER_UNLOCK, ACCOUNT, maTK, "Mở khóa tài khoản " + user.getTenDangNhap());
        }
        return UserMapper.toDto(user);
    }

    private void applyRole(String currentMaTK, User user, Role newRole) {
        if (user.getVaiTro() == newRole) {
            return;
        }
        if (currentMaTK.equals(user.getMaTK())) {
            throw new BusinessException(ErrorCode.SELF_ACTION_FORBIDDEN, "Không thể tự thay đổi vai trò của chính mình");
        }
        ensureNotLastActiveAdmin(user);
        user.setVaiTro(newRole);
    }

    /** BR-05: hệ thống luôn còn ít nhất một Admin đang hoạt động. */
    private void ensureNotLastActiveAdmin(User user) {
        boolean isActiveAdmin = user.getVaiTro() == Role.ADMIN && user.getTrangThaiTK() == AccountStatus.ACTIVE;
        if (isActiveAdmin && userRepository.countByVaiTroAndTrangThaiTK(Role.ADMIN, AccountStatus.ACTIVE) <= 1) {
            throw new BusinessException(ErrorCode.LAST_ADMIN);
        }
    }

    private static String describeChange(String field, String oldValue, String newValue) {
        return oldValue.equals(newValue) ? "" : field + ": " + oldValue + " → " + newValue + ". ";
    }

    private User find(String maTK) {
        return userRepository.findById(maTK).orElseThrow(() -> new ResourceNotFoundException("tài khoản", maTK));
    }
}
