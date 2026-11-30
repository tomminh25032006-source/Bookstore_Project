package com.bookstore.modules.profile.service;

import com.bookstore.common.enums.AuditAction;
import com.bookstore.common.exception.BusinessException;
import com.bookstore.common.exception.ErrorCode;
import com.bookstore.common.exception.ResourceNotFoundException;
import com.bookstore.common.util.IdGenerator;
import com.bookstore.modules.audit.service.AuditLogService;
import com.bookstore.modules.profile.dto.ProfileDtos.AddressDto;
import com.bookstore.modules.profile.dto.ProfileDtos.AddressRequest;
import com.bookstore.modules.profile.dto.ProfileDtos.UpdateProfileRequest;
import com.bookstore.modules.profile.entity.Address;
import com.bookstore.modules.profile.repository.AddressRepository;
import com.bookstore.modules.user.dto.UserDtos.UserDto;
import com.bookstore.modules.user.entity.User;
import com.bookstore.modules.user.mapper.UserMapper;
import com.bookstore.modules.user.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.StringUtils;

import java.time.LocalDate;
import java.util.Arrays;
import java.util.List;
import java.util.Locale;
import java.util.Optional;
import java.util.stream.Collectors;

/** Hồ sơ cá nhân (mọi vai trò) và sổ địa chỉ giao hàng (người mua). */
@Service
@RequiredArgsConstructor
public class ProfileService {

    private static final int MAX_ADDRESSES = 10;
    private static final LocalDate MIN_BIRTH_DATE = LocalDate.of(1900, 1, 1);

    private final UserRepository userRepository;
    private final AddressRepository addressRepository;
    private final IdGenerator idGenerator;
    private final AuditLogService auditLogService;

    // ===================== Hồ sơ =====================

    @Transactional(readOnly = true)
    public UserDto getProfile(String maTK) {
        return UserMapper.toDto(findUser(maTK));
    }

    @Transactional
    public UserDto updateProfile(String maTK, UpdateProfileRequest request) {
        User user = findUser(maTK);
        String cccd = blankToNull(request.cccd());
        if (cccd != null && userRepository.existsByCccdAndMaTKNot(cccd, maTK)) {
            throw new BusinessException(ErrorCode.CCCD_EXISTS);
        }
        if (request.ngaySinh() != null && request.ngaySinh().isBefore(MIN_BIRTH_DATE)) {
            throw new BusinessException(ErrorCode.VALIDATION_ERROR, "Ngày sinh không hợp lệ");
        }
        user.setHoTen(blankToNull(request.hoTen()));
        user.setSoDienThoai(blankToNull(request.soDienThoai()));
        user.setEmail(blankToNull(request.email()));
        user.setGioiTinh(blankToNull(request.gioiTinh()));
        user.setNgaySinh(request.ngaySinh());
        user.setCccd(cccd);
        auditLogService.log(AuditAction.PROFILE_UPDATE, "Tài khoản", maTK, "Cập nhật thông tin cá nhân");
        return UserMapper.toDto(user);
    }

    // ===================== Sổ địa chỉ =====================

    @Transactional(readOnly = true)
    public List<AddressDto> listAddresses(String maTK) {
        return addressRepository.findByUserMaTKOrderByMacDinhDescMaDCAsc(maTK).stream()
                .map(ProfileService::toDto)
                .toList();
    }

    @Transactional
    public AddressDto createAddress(String maTK, AddressRequest request) {
        List<Address> existing = addressRepository.findByUserMaTKOrderByMacDinhDescMaDCAsc(maTK);
        if (findDuplicate(existing, request, null).isPresent()) {
            throw new BusinessException(ErrorCode.ADDRESS_DUPLICATE);
        }
        if (existing.size() >= MAX_ADDRESSES) {
            throw new BusinessException(ErrorCode.ADDRESS_LIMIT);
        }
        return toDto(insert(maTK, request, existing));
    }

    /**
     * Lưu địa chỉ nhập tay lúc đặt hàng: trùng với địa chỉ đã có hoặc sổ đã đầy thì bỏ qua,
     * không làm hỏng việc đặt hàng.
     */
    @Transactional
    public void saveFromCheckout(String maTK, AddressRequest request) {
        List<Address> existing = addressRepository.findByUserMaTKOrderByMacDinhDescMaDCAsc(maTK);
        if (existing.size() < MAX_ADDRESSES && findDuplicate(existing, request, null).isEmpty()) {
            insert(maTK, request, existing);
        }
    }

    private Address insert(String maTK, AddressRequest request, List<Address> existing) {
        Address address = new Address();
        address.setMaDC(idGenerator.nextAddressId());
        address.setUser(userRepository.getReferenceById(maTK));
        apply(request, address);
        // Địa chỉ đầu tiên luôn là mặc định
        boolean makeDefault = existing.isEmpty() || Boolean.TRUE.equals(request.macDinh());
        if (makeDefault) {
            existing.forEach(a -> a.setMacDinh(false));
        }
        address.setMacDinh(makeDefault);
        return addressRepository.save(address);
    }

    @Transactional
    public AddressDto updateAddress(String maTK, String maDC, AddressRequest request) {
        Address address = findOwnedAddress(maTK, maDC);
        if (findDuplicate(addressRepository.findByUserMaTKOrderByMacDinhDescMaDCAsc(maTK), request, maDC).isPresent()) {
            throw new BusinessException(ErrorCode.ADDRESS_DUPLICATE, "Sửa xong sẽ trùng với một địa chỉ khác trong sổ");
        }
        apply(request, address);
        if (Boolean.TRUE.equals(request.macDinh()) && !address.isMacDinh()) {
            makeDefault(maTK, address);
        }
        return toDto(address);
    }

    @Transactional
    public AddressDto setDefault(String maTK, String maDC) {
        Address address = findOwnedAddress(maTK, maDC);
        makeDefault(maTK, address);
        return toDto(address);
    }

    /** Xóa địa chỉ mặc định thì địa chỉ còn lại đầu tiên trở thành mặc định. Đơn cũ không bị ảnh hưởng (đã chép địa chỉ). */
    @Transactional
    public void deleteAddress(String maTK, String maDC) {
        Address address = findOwnedAddress(maTK, maDC);
        boolean wasDefault = address.isMacDinh();
        addressRepository.delete(address);
        if (wasDefault) {
            addressRepository.findByUserMaTKOrderByMacDinhDescMaDCAsc(maTK).stream()
                    .filter(a -> !a.getMaDC().equals(maDC))
                    .findFirst()
                    .ifPresent(a -> a.setMacDinh(true));
        }
    }

    @Transactional(readOnly = true)
    public Address findOwnedAddress(String maTK, String maDC) {
        return addressRepository.findByMaDCAndUserMaTK(maDC, maTK)
                .orElseThrow(() -> new ResourceNotFoundException("địa chỉ", maDC));
    }

    private void makeDefault(String maTK, Address target) {
        addressRepository.findByUserMaTKOrderByMacDinhDescMaDCAsc(maTK)
                .forEach(a -> a.setMacDinh(a.getMaDC().equals(target.getMaDC())));
        target.setMacDinh(true);
    }

    /** Trùng khi cùng người nhận, SĐT và địa chỉ (bỏ qua hoa/thường và khoảng trắng thừa). */
    private static Optional<Address> findDuplicate(List<Address> existing, AddressRequest r, String exceptMaDC) {
        String key = addressKey(r.tenNguoiNhan(), r.soDienThoai(), r.diaChiCuThe(), r.phuongXa(), r.tinhThanh());
        return existing.stream()
                .filter(a -> !a.getMaDC().equals(exceptMaDC))
                .filter(a -> key.equals(addressKey(a.getTenNguoiNhan(), a.getSoDienThoai(), a.getDiaChiCuThe(),
                        a.getPhuongXa(), a.getTinhThanh())))
                .findFirst();
    }

    private static String addressKey(String... parts) {
        return Arrays.stream(parts)
                .map(p -> p == null ? "" : p.trim().replaceAll("\\s+", " ").toLowerCase(Locale.ROOT))
                .collect(Collectors.joining("|"));
    }

    private static void apply(AddressRequest r, Address a) {
        a.setTenNguoiNhan(r.tenNguoiNhan().trim());
        a.setSoDienThoai(r.soDienThoai().trim());
        a.setDiaChiCuThe(r.diaChiCuThe().trim());
        a.setPhuongXa(r.phuongXa().trim());
        a.setTinhThanh(r.tinhThanh().trim());
    }

    public static AddressDto toDto(Address a) {
        return new AddressDto(a.getMaDC(), a.getTenNguoiNhan(), a.getSoDienThoai(), a.getDiaChiCuThe(),
                a.getPhuongXa(), a.getTinhThanh(), a.isMacDinh(), a.getDiaChiDayDu());
    }

    private User findUser(String maTK) {
        return userRepository.findById(maTK).orElseThrow(() -> new ResourceNotFoundException("tài khoản", maTK));
    }

    private static String blankToNull(String value) {
        return StringUtils.hasText(value) ? value.trim() : null;
    }
}
