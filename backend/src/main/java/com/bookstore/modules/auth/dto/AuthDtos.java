package com.bookstore.modules.auth.dto;

import com.bookstore.modules.user.dto.UserDtos;
import com.bookstore.modules.user.dto.UserDtos.UserDto;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

public final class AuthDtos {

    private AuthDtos() {
    }

    public record LoginRequest(
            @NotBlank(message = "Vui lòng nhập tên đăng nhập") String tenDangNhap,
            @NotBlank(message = "Vui lòng nhập mật khẩu") String matKhau
    ) {
    }

    public record LoginResponse(String accessToken, String tokenType, long expiresIn, UserDto user) {
    }

    public record RegisterRequest(
            @NotBlank(message = "Vui lòng nhập tên đăng nhập")
            @Size(min = 3, max = 50, message = "Tên đăng nhập dài 3–50 ký tự")
            @Pattern(regexp = UserDtos.USERNAME_REGEX, message = UserDtos.USERNAME_MESSAGE)
            String tenDangNhap,

            @NotBlank(message = "Vui lòng nhập mật khẩu")
            @Size(min = 6, max = 100, message = "Mật khẩu dài tối thiểu 6 ký tự")
            String matKhau,

            @NotBlank(message = "Vui lòng nhập lại mật khẩu")
            String xacNhanMatKhau,

            @Size(max = 100, message = "Họ tên tối đa 100 ký tự")
            String hoTen
    ) {
    }

    public record ChangePasswordRequest(
            @NotBlank(message = "Vui lòng nhập mật khẩu hiện tại") String matKhauCu,

            @NotBlank(message = "Vui lòng nhập mật khẩu mới")
            @Size(min = 6, max = 100, message = "Mật khẩu dài tối thiểu 6 ký tự")
            String matKhauMoi
    ) {
    }
}
