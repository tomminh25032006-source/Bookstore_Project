package com.bookstore.security;

import com.bookstore.common.enums.AccountStatus;
import com.bookstore.common.enums.Role;
import com.bookstore.modules.user.entity.User;
import lombok.Getter;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.userdetails.UserDetails;

import java.util.Collection;
import java.util.List;

@Getter
public class UserPrincipal implements UserDetails {

    private final String maTK;
    private final String username;
    private final String password;
    private final Role role;
    private final boolean locked;

    public UserPrincipal(User user) {
        this.maTK = user.getMaTK();
        this.username = user.getTenDangNhap();
        this.password = user.getMatKhau();
        this.role = user.getVaiTro();
        this.locked = user.getTrangThaiTK() == AccountStatus.LOCKED;
    }

    @Override
    public Collection<? extends GrantedAuthority> getAuthorities() {
        return List.of(new SimpleGrantedAuthority(role.authority()));
    }

    @Override
    public boolean isAccountNonLocked() {
        return !locked;
    }
}
