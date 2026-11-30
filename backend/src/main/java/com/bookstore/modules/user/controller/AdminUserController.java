package com.bookstore.modules.user.controller;

import com.bookstore.common.enums.AccountStatus;
import com.bookstore.common.enums.Role;
import com.bookstore.common.response.ApiResponse;
import com.bookstore.common.response.PageResponse;
import com.bookstore.modules.user.dto.UserDtos.CreateUserRequest;
import com.bookstore.modules.user.dto.UserDtos.ResetPasswordRequest;
import com.bookstore.modules.user.dto.UserDtos.UpdateRoleRequest;
import com.bookstore.modules.user.dto.UserDtos.UpdateUserRequest;
import com.bookstore.modules.user.dto.UserDtos.UserDto;
import com.bookstore.modules.user.service.UserService;
import com.bookstore.security.CurrentUser;
import com.bookstore.security.UserPrincipal;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.data.web.PageableDefault;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/admin/users")
@RequiredArgsConstructor
public class AdminUserController {

    private final UserService userService;

    @GetMapping
    public ApiResponse<PageResponse<UserDto>> search(
            @RequestParam(required = false) String keyword,
            @RequestParam(required = false) Role vaiTro,
            @RequestParam(required = false) AccountStatus trangThai,
            @PageableDefault(size = 10, sort = "maTK", direction = Sort.Direction.ASC) Pageable pageable) {
        return ApiResponse.ok(userService.search(keyword, vaiTro, trangThai, pageable));
    }

    @GetMapping("/{maTK}")
    public ApiResponse<UserDto> get(@PathVariable String maTK) {
        return ApiResponse.ok(userService.get(maTK));
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public ApiResponse<UserDto> create(@Valid @RequestBody CreateUserRequest request) {
        return ApiResponse.ok(userService.create(request), "Đã tạo tài khoản");
    }

    @PutMapping("/{maTK}")
    public ApiResponse<UserDto> update(@CurrentUser UserPrincipal me, @PathVariable String maTK,
                                       @Valid @RequestBody UpdateUserRequest request) {
        return ApiResponse.ok(userService.update(me.getMaTK(), maTK, request), "Đã cập nhật tài khoản");
    }

    @PatchMapping("/{maTK}/role")
    public ApiResponse<UserDto> changeRole(@CurrentUser UserPrincipal me, @PathVariable String maTK,
                                           @Valid @RequestBody UpdateRoleRequest request) {
        return ApiResponse.ok(userService.changeRole(me.getMaTK(), maTK, request.vaiTro()), "Đã phân quyền");
    }

    @PatchMapping("/{maTK}/reset-password")
    public ApiResponse<Void> resetPassword(@PathVariable String maTK,
                                           @Valid @RequestBody ResetPasswordRequest request) {
        userService.resetPassword(maTK, request.matKhauMoi());
        return ApiResponse.ok(null, "Đã đặt lại mật khẩu");
    }

    @PatchMapping("/{maTK}/lock")
    public ApiResponse<UserDto> lock(@CurrentUser UserPrincipal me, @PathVariable String maTK) {
        return ApiResponse.ok(userService.lock(me.getMaTK(), maTK), "Đã khóa tài khoản");
    }

    @PatchMapping("/{maTK}/unlock")
    public ApiResponse<UserDto> unlock(@PathVariable String maTK) {
        return ApiResponse.ok(userService.unlock(maTK), "Đã mở khóa tài khoản");
    }
}
