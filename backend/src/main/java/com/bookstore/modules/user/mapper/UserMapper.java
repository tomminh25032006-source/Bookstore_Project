package com.bookstore.modules.user.mapper;

import com.bookstore.modules.user.dto.UserDtos.UserDto;
import com.bookstore.modules.user.entity.User;

public final class UserMapper {

    private UserMapper() {
    }

    public static UserDto toDto(User user) {
        return new UserDto(user.getMaTK(), user.getTenDangNhap(), user.getVaiTro(), user.getTrangThaiTK(),
                user.getHoTen(), user.getSoDienThoai(), user.getEmail(),
                user.getGioiTinh(), user.getNgaySinh(), user.getCccd());
    }
}
