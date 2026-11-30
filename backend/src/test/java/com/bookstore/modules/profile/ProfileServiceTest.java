package com.bookstore.modules.profile;

import com.bookstore.common.exception.BusinessException;
import com.bookstore.common.exception.ErrorCode;
import com.bookstore.common.util.IdGenerator;
import com.bookstore.modules.audit.service.AuditLogService;
import com.bookstore.modules.profile.dto.ProfileDtos.AddressRequest;
import com.bookstore.modules.profile.dto.ProfileDtos.UpdateProfileRequest;
import com.bookstore.modules.profile.entity.Address;
import com.bookstore.modules.profile.repository.AddressRepository;
import com.bookstore.modules.profile.service.ProfileService;
import com.bookstore.modules.user.entity.User;
import com.bookstore.modules.user.repository.UserRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class ProfileServiceTest {

    @Mock
    private UserRepository userRepository;
    @Mock
    private AddressRepository addressRepository;
    @Mock
    private IdGenerator idGenerator;
    @Mock
    private AuditLogService auditLogService;

    private ProfileService profileService;

    @BeforeEach
    void setUp() {
        profileService = new ProfileService(userRepository, addressRepository, idGenerator, auditLogService);
    }

    private static Address saved(String maDC) {
        Address a = new Address();
        a.setMaDC(maDC);
        a.setTenNguoiNhan("Nguyễn Văn A");
        a.setSoDienThoai("0912345678");
        a.setDiaChiCuThe("12 Lê Lợi");
        a.setPhuongXa("Phường Bến Thành");
        a.setTinhThanh("TP. Hồ Chí Minh");
        a.setMacDinh(true);
        return a;
    }

    /** Khác hoa/thường và khoảng trắng thừa vẫn tính là trùng. */
    private static AddressRequest sameAddressDifferentSpacing() {
        return new AddressRequest(" nguyễn văn a ", "0912345678", "12  Lê lợi", "phường bến thành", "TP. Hồ Chí Minh", false);
    }

    @Test
    void createAddress_rejectsDuplicate() {
        when(addressRepository.findByUserMaTKOrderByMacDinhDescMaDCAsc("TK004")).thenReturn(List.of(saved("DC001")));

        assertThatThrownBy(() -> profileService.createAddress("TK004", sameAddressDifferentSpacing()))
                .isInstanceOf(BusinessException.class)
                .extracting("errorCode").isEqualTo(ErrorCode.ADDRESS_DUPLICATE);
        verify(addressRepository, never()).save(any());
    }

    @Test
    void saveFromCheckout_skipsDuplicateWithoutError() {
        when(addressRepository.findByUserMaTKOrderByMacDinhDescMaDCAsc("TK004")).thenReturn(List.of(saved("DC001")));

        profileService.saveFromCheckout("TK004", sameAddressDifferentSpacing());

        verify(addressRepository, never()).save(any());
    }

    @Test
    void updateAddress_keepingSameValues_isNotDuplicateOfItself() {
        Address own = saved("DC001");
        when(addressRepository.findByMaDCAndUserMaTK("DC001", "TK004")).thenReturn(Optional.of(own));
        when(addressRepository.findByUserMaTKOrderByMacDinhDescMaDCAsc("TK004")).thenReturn(List.of(own));

        assertThat(profileService.updateAddress("TK004", "DC001", sameAddressDifferentSpacing()).maDC()).isEqualTo("DC001");
    }

    @Test
    void updateProfile_rejectsCccdUsedByAnotherAccount() {
        when(userRepository.findById("TK004")).thenReturn(Optional.of(new User()));
        when(userRepository.existsByCccdAndMaTKNot("079201001234", "TK004")).thenReturn(true);
        UpdateProfileRequest request = new UpdateProfileRequest("A", null, null, "Nam", LocalDate.of(2001, 5, 1), "079201001234");

        assertThatThrownBy(() -> profileService.updateProfile("TK004", request))
                .isInstanceOf(BusinessException.class)
                .extracting("errorCode").isEqualTo(ErrorCode.CCCD_EXISTS);
    }
}
