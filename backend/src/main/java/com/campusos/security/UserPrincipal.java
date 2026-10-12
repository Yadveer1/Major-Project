package com.campusos.security;

import com.campusos.user.model.User;
import com.campusos.user.model.UserStatus;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.userdetails.UserDetails;

import java.util.Collection;
import java.util.HashSet;
import java.util.Set;

@Getter
@Builder
@AllArgsConstructor
public class UserPrincipal implements UserDetails {

    private final Long id;
    private final String publicId;
    private final String name;
    private final String email;
    private final String password;
    private final String role;
    private final Long departmentId;
    private final String departmentCode;
    private final UserStatus status;
    private final Collection<? extends GrantedAuthority> authorities;

    public static UserPrincipal create(User user) {
        Set<GrantedAuthority> authorities = new HashSet<>();
        // Add Role with Spring Security standard prefix
        authorities.add(new SimpleGrantedAuthority("ROLE_" + user.getRole().getName().name()));

        // Add explicit permissions
        if (user.getRole().getPermissions() != null) {
            user.getRole().getPermissions().forEach(permission ->
                    authorities.add(new SimpleGrantedAuthority(permission.getName().name())));
        }

        return UserPrincipal.builder()
                .id(user.getId())
                .publicId(user.getPublicId())
                .name(user.getName())
                .email(user.getEmail())
                .password(user.getPasswordHash())
                .role(user.getRole().getName().name())
                .departmentId(user.getDepartment() != null ? user.getDepartment().getId() : null)
                .departmentCode(user.getDepartment() != null ? user.getDepartment().getCode() : null)
                .status(user.getStatus())
                .authorities(authorities)
                .build();
    }

    @Override
    public Collection<? extends GrantedAuthority> getAuthorities() {
        return authorities;
    }

    @Override
    public String getPassword() {
        return password;
    }

    @Override
    public String getUsername() {
        return email;
    }

    @Override
    public boolean isAccountNonExpired() {
        return true;
    }

    @Override
    public boolean isAccountNonLocked() {
        return status != UserStatus.SUSPENDED;
    }

    @Override
    public boolean isCredentialsNonExpired() {
        return true;
    }

    @Override
    public boolean isEnabled() {
        return status == UserStatus.ACTIVE;
    }
}
