package com.bookstore.modules.profile.controller;

import com.bookstore.common.response.ApiResponse;
import com.bookstore.modules.profile.dto.ProfileDtos.AddressDto;
import com.bookstore.modules.profile.dto.ProfileDtos.AddressRequest;
import com.bookstore.modules.profile.dto.ProfileDtos.UpdateProfileRequest;
import com.bookstore.modules.profile.service.ProfileService;
import com.bookstore.modules.user.dto.UserDtos.UserDto;
import com.bookstore.security.CurrentUser;
import com.bookstore.security.UserPrincipal;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

/**
 * /api/profile: mọi vai trò đã đăng nhập (xem / sửa thông tin cá nhân).
 * /api/profile/addresses: chỉ Người mua hàng (xem SecurityConfig).
 * Đổi mật khẩu dùng PUT /api/auth/change-password.
 */
@RestController
@RequestMapping("/api/profile")
@RequiredArgsConstructor
public class ProfileController {

    private final ProfileService profileService;

    @GetMapping
    public ApiResponse<UserDto> get(@CurrentUser UserPrincipal me) {
        return ApiResponse.ok(profileService.getProfile(me.getMaTK()));
    }

    @PutMapping
    public ApiResponse<UserDto> update(@CurrentUser UserPrincipal me, @Valid @RequestBody UpdateProfileRequest request) {
        return ApiResponse.ok(profileService.updateProfile(me.getMaTK(), request), "Đã cập nhật thông tin");
    }

    @GetMapping("/addresses")
    public ApiResponse<List<AddressDto>> addresses(@CurrentUser UserPrincipal me) {
        return ApiResponse.ok(profileService.listAddresses(me.getMaTK()));
    }

    @PostMapping("/addresses")
    @ResponseStatus(HttpStatus.CREATED)
    public ApiResponse<AddressDto> createAddress(@CurrentUser UserPrincipal me,
                                                 @Valid @RequestBody AddressRequest request) {
        return ApiResponse.ok(profileService.createAddress(me.getMaTK(), request), "Đã thêm địa chỉ");
    }

    @PutMapping("/addresses/{maDC}")
    public ApiResponse<AddressDto> updateAddress(@CurrentUser UserPrincipal me, @PathVariable String maDC,
                                                 @Valid @RequestBody AddressRequest request) {
        return ApiResponse.ok(profileService.updateAddress(me.getMaTK(), maDC, request), "Đã cập nhật địa chỉ");
    }

    @PatchMapping("/addresses/{maDC}/default")
    public ApiResponse<AddressDto> setDefault(@CurrentUser UserPrincipal me, @PathVariable String maDC) {
        return ApiResponse.ok(profileService.setDefault(me.getMaTK(), maDC), "Đã đặt làm địa chỉ mặc định");
    }

    @DeleteMapping("/addresses/{maDC}")
    public ApiResponse<Void> deleteAddress(@CurrentUser UserPrincipal me, @PathVariable String maDC) {
        profileService.deleteAddress(me.getMaTK(), maDC);
        return ApiResponse.ok(null, "Đã xóa địa chỉ");
    }
}
