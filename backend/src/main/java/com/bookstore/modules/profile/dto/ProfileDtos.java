package com.bookstore.modules.profile.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Past;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

import java.time.LocalDate;

public final class ProfileDtos {

    private ProfileDtos() {
    }

    /** Số điện thoại Việt Nam: 0xxxxxxxxx hoặc +84xxxxxxxxx. */
    public static final String PHONE_REGEX = "^(0|\\+84)\\d{9}$";
    public static final String PHONE_MESSAGE = "Số điện thoại không hợp lệ (VD: 0912345678)";

    public record UpdateProfileRequest(
            @Size(max = 100, message = "Họ tên tối đa 100 ký tự")
            String hoTen,

            @Pattern(regexp = "^$|" + PHONE_REGEX, message = PHONE_MESSAGE)
            String soDienThoai,

            @Email(message = "Email không hợp lệ")
            @Size(max = 100, message = "Email tối đa 100 ký tự")
            String email,

            @Pattern(regexp = "^$|^(Nam|Nữ|Khác)$", message = "Giới tính không hợp lệ")
            String gioiTinh,

            @Past(message = "Ngày sinh phải trước hôm nay")
            LocalDate ngaySinh,

            @Pattern(regexp = "^$|^\\d{12}$", message = "Số CCCD gồm đúng 12 chữ số")
            String cccd
    ) {
    }

    /** Dùng cho sổ địa chỉ và cho địa chỉ giao hàng nhập tay khi đặt hàng. */
    public record AddressRequest(
            @NotBlank(message = "Vui lòng nhập tên người nhận")
            @Size(max = 100, message = "Tên người nhận tối đa 100 ký tự")
            String tenNguoiNhan,

            @NotBlank(message = "Vui lòng nhập số điện thoại")
            @Pattern(regexp = PHONE_REGEX, message = PHONE_MESSAGE)
            String soDienThoai,

            @NotBlank(message = "Vui lòng nhập số nhà, tên đường")
            @Size(max = 255, message = "Địa chỉ tối đa 255 ký tự")
            String diaChiCuThe,

            @NotBlank(message = "Vui lòng nhập phường / xã")
            @Size(max = 100, message = "Phường / xã tối đa 100 ký tự")
            String phuongXa,

            @NotBlank(message = "Vui lòng nhập tỉnh / thành phố")
            @Size(max = 100, message = "Tỉnh / thành phố tối đa 100 ký tự")
            String tinhThanh,

            Boolean macDinh
    ) {
        public String diaChiDayDu() {
            return diaChiCuThe.trim() + ", " + phuongXa.trim() + ", " + tinhThanh.trim();
        }
    }

    public record AddressDto(String maDC, String tenNguoiNhan, String soDienThoai, String diaChiCuThe,
                             String phuongXa, String tinhThanh, boolean macDinh, String diaChiDayDu) {
    }
}
