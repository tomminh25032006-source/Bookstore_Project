package com.bookstore.modules.auth.service;

import com.bookstore.common.enums.AccountStatus;
import com.bookstore.common.enums.AuditAction;
import com.bookstore.common.enums.Role;
import com.bookstore.common.exception.BusinessException;
import com.bookstore.common.exception.ErrorCode;
import com.bookstore.common.exception.ResourceNotFoundException;
import com.bookstore.common.util.IdGenerator;
import com.bookstore.modules.audit.service.AuditLogService;
import com.bookstore.modules.auth.dto.AuthDtos.ChangePasswordRequest;
import com.bookstore.modules.auth.dto.AuthDtos.LoginRequest;
import com.bookstore.modules.auth.dto.AuthDtos.LoginResponse;
import com.bookstore.modules.auth.dto.AuthDtos.RegisterRequest;
import com.bookstore.modules.user.dto.UserDtos.UserDto;
import com.bookstore.modules.user.entity.User;
import com.bookstore.modules.user.mapper.UserMapper;
import com.bookstore.modules.user.repository.UserRepository;
import com.bookstore.security.JwtTokenProvider;
import com.bookstore.security.UserPrincipal;
import lombok.RequiredArgsConstructor;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.StringUtils;

import java.util.Optional;

@Service
@RequiredArgsConstructor
public class AuthService {

    private static final String ACCOUNT = "Tài khoản";

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtTokenProvider tokenProvider;
    private final IdGenerator idGenerator;
    private final AuditLogService auditLogService;

    @Transactional(readOnly = true)
    public LoginResponse login(LoginRequest request) {
        String username = request.tenDangNhap().trim();
        Optional<User> found = userRepository.findByTenDangNhap(username);
        String maTK = found.map(User::getMaTK).orElse(null);
        if (found.isEmpty() || !passwordEncoder.matches(request.matKhau(), found.get().getMatKhau())) {
            auditLogService.logNow(maTK, username, AuditAction.LOGIN_FAILED, ACCOUNT, maTK,
                    found.isEmpty() ? "Tên đăng nhập không tồn tại" : "Sai mật khẩu");
            throw new BusinessException(ErrorCode.INVALID_CREDENTIALS);
        }
        User user = found.get();
        if (user.getTrangThaiTK() == AccountStatus.LOCKED) {
            auditLogService.logNow(maTK, username, AuditAction.LOGIN_FAILED, ACCOUNT, maTK, "Tài khoản đã bị khóa");
            throw new BusinessException(ErrorCode.ACCOUNT_LOCKED);
        }
        String token = tokenProvider.generateToken(new UserPrincipal(user));
        auditLogService.logAs(maTK, username, AuditAction.LOGIN_SUCCESS, ACCOUNT, maTK,
                "Đăng nhập với vai trò " + user.getVaiTro().getDbValue());
        return new LoginResponse(token, "Bearer", tokenProvider.getExpirationSeconds(), UserMapper.toDto(user));
    }

    /** BR-04: người tự đăng ký luôn có vai trò Người mua hàng. */
    @Transactional
    public UserDto register(RegisterRequest request) {
        if (!request.matKhau().equals(request.xacNhanMatKhau())) {
            throw new BusinessException(ErrorCode.PASSWORD_MISMATCH);
        }
        String username = request.tenDangNhap().trim();
        if (userRepository.existsByTenDangNhap(username)) {
            throw new BusinessException(ErrorCode.USERNAME_EXISTS);
        }
        User user = User.builder()
                .maTK(idGenerator.nextUserId())
                .tenDangNhap(username)
                .matKhau(passwordEncoder.encode(request.matKhau()))
                .vaiTro(Role.CUSTOMER)
                .trangThaiTK(AccountStatus.ACTIVE)
                .hoTen(StringUtils.hasText(request.hoTen()) ? request.hoTen().trim() : null)
                .build();
        userRepository.save(user);
        auditLogService.logAs(user.getMaTK(), username, AuditAction.REGISTER, ACCOUNT, user.getMaTK(),
                "Đăng ký tài khoản người mua");
        return UserMapper.toDto(user);
    }

    @Transactional(readOnly = true)
    public UserDto me(String maTK) {
        return UserMapper.toDto(find(maTK));
    }

    @Transactional
    public void changePassword(String maTK, ChangePasswordRequest request) {
        User user = find(maTK);
        if (!passwordEncoder.matches(request.matKhauCu(), user.getMatKhau())) {
            throw new BusinessException(ErrorCode.WRONG_PASSWORD);
        }
        user.setMatKhau(passwordEncoder.encode(request.matKhauMoi()));
        auditLogService.log(AuditAction.PASSWORD_CHANGE, ACCOUNT, maTK, "Tự đổi mật khẩu");
    }

    private User find(String maTK) {
        return userRepository.findById(maTK).orElseThrow(() -> new ResourceNotFoundException("tài khoản", maTK));
    }
}
