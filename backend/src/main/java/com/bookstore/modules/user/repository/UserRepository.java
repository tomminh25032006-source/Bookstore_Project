package com.bookstore.modules.user.repository;

import com.bookstore.common.enums.AccountStatus;
import com.bookstore.common.enums.Role;
import com.bookstore.modules.user.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;

import java.util.Optional;

public interface UserRepository extends JpaRepository<User, String>, JpaSpecificationExecutor<User> {

    Optional<User> findByTenDangNhap(String tenDangNhap);

    boolean existsByTenDangNhap(String tenDangNhap);

    boolean existsByTenDangNhapAndMaTKNot(String tenDangNhap, String maTK);

    boolean existsByCccdAndMaTKNot(String cccd, String maTK);

    long countByVaiTroAndTrangThaiTK(Role vaiTro, AccountStatus trangThaiTK);

    long countByVaiTro(Role vaiTro);

    long countByTrangThaiTK(AccountStatus trangThaiTK);
}
