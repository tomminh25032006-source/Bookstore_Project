package com.bookstore.modules.auth.controller;

import com.bookstore.common.response.ApiResponse;
import com.bookstore.modules.auth.dto.AuthDtos.ChangePasswordRequest;
import com.bookstore.modules.auth.dto.AuthDtos.LoginRequest;
import com.bookstore.modules.auth.dto.AuthDtos.LoginResponse;
import com.bookstore.modules.auth.dto.AuthDtos.RegisterRequest;
import com.bookstore.modules.auth.service.AuthService;
import com.bookstore.modules.user.dto.UserDtos.UserDto;
import com.bookstore.security.CurrentUser;
import com.bookstore.security.UserPrincipal;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/auth")
@RequiredArgsConstructor
public class AuthController {

    private final AuthService authService;

    @PostMapping("/login")
    public ApiResponse<LoginResponse> login(@Valid @RequestBody LoginRequest request) {
        return ApiResponse.ok(authService.login(request), "Đăng nhập thành công");
    }

    @PostMapping("/register")
    @ResponseStatus(HttpStatus.CREATED)
    public ApiResponse<UserDto> register(@Valid @RequestBody RegisterRequest request) {
        return ApiResponse.ok(authService.register(request), "Đăng ký thành công");
    }

    @GetMapping("/me")
    public ApiResponse<UserDto> me(@CurrentUser UserPrincipal me) {
        return ApiResponse.ok(authService.me(me.getMaTK()));
    }

    @PutMapping("/change-password")
    public ApiResponse<Void> changePassword(@CurrentUser UserPrincipal me,
                                            @Valid @RequestBody ChangePasswordRequest request) {
        authService.changePassword(me.getMaTK(), request);
        return ApiResponse.ok(null, "Đã đổi mật khẩu");
    }
}
