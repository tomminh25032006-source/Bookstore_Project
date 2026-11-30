package com.bookstore.modules.user.dto;

import com.bookstore.common.enums.AccountStatus;
import com.bookstore.common.enums.Role;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

import java.time.LocalDate;

/** Các DTO của module tài khoản. */
public final class UserDtos {

    private UserDtos() {
    }

    public static final String USERNAME_REGEX = "^[a-zA-Z0-9_.]+$";
    public static final String USERNAME_MESSAGE = "Tên đăng nhập chỉ gồm chữ không dấu, số, dấu chấm hoặc gạch dưới";

    public record UserDto(String maTK, String tenDangNhap, Role vaiTro, AccountStatus trangThai,
                          String hoTen, String soDienThoai, String email,
                          String gioiTinh, LocalDate ngaySinh, String cccd) {
    }

    public record CreateUserRequest(
            @NotBlank(message = "Vui lòng nhập tên đăng nhập")
            @Size(min = 3, max = 50, message = "Tên đăng nhập dài 3–50 ký tự")
            @Pattern(regexp = USERNAME_REGEX, message = USERNAME_MESSAGE)
            String tenDangNhap,

            @NotBlank(message = "Vui lòng nhập mật khẩu")
            @Size(min = 6, max = 100, message = "Mật khẩu dài tối thiểu 6 ký tự")
            String matKhau,

            @NotNull(message = "Vui lòng chọn vai trò")
            Role vaiTro
    ) {
    }

    public record UpdateUserRequest(
            @NotBlank(message = "Vui lòng nhập tên đăng nhập")
            @Size(min = 3, max = 50, message = "Tên đăng nhập dài 3–50 ký tự")
            @Pattern(regexp = USERNAME_REGEX, message = USERNAME_MESSAGE)
            String tenDangNhap,

            @NotNull(message = "Vui lòng chọn vai trò")
            Role vaiTro
    ) {
    }

    public record UpdateRoleRequest(@NotNull(message = "Vui lòng chọn vai trò") Role vaiTro) {
    }

    public record ResetPasswordRequest(
            @NotBlank(message = "Vui lòng nhập mật khẩu mới")
            @Size(min = 6, max = 100, message = "Mật khẩu dài tối thiểu 6 ký tự")
            String matKhauMoi
    ) {
    }
}
