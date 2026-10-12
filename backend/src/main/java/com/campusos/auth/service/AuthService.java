package com.campusos.auth.service;

import com.campusos.audit.service.AuditLogService;
import com.campusos.auth.dto.AuthDto;
import com.campusos.auth.model.PasswordResetToken;
import com.campusos.auth.model.RefreshToken;
import com.campusos.auth.repository.PasswordResetTokenRepository;
import com.campusos.auth.repository.RefreshTokenRepository;
import com.campusos.common.email.EmailService;
import com.campusos.common.exception.BadRequestException;
import com.campusos.common.exception.DuplicateResourceException;
import com.campusos.common.exception.InvalidTokenException;
import com.campusos.common.exception.ResourceNotFoundException;
import com.campusos.department.model.Department;
import com.campusos.department.repository.DepartmentRepository;
import com.campusos.security.JwtTokenProvider;
import com.campusos.security.UserPrincipal;
import com.campusos.user.dto.UserDto;
import com.campusos.user.model.*;
import com.campusos.user.repository.*;
import jakarta.servlet.http.HttpServletRequest;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.util.List;

@Slf4j
@Service
@RequiredArgsConstructor
public class AuthService {

    private final UserRepository userRepository;
    private final RoleRepository roleRepository;
    private final DepartmentRepository departmentRepository;
    private final StudentProfileRepository studentProfileRepository;
    private final FacultyProfileRepository facultyProfileRepository;
    private final StaffProfileRepository staffProfileRepository;
    private final RefreshTokenRepository refreshTokenRepository;
    private final PasswordResetTokenRepository passwordResetTokenRepository;
    private final PasswordEncoder passwordEncoder;
    private final AuthenticationManager authenticationManager;
    private final JwtTokenProvider tokenProvider;
    private final EmailService emailService;
    private final AuditLogService auditLogService;

    @Value("${app.jwt.access-expiration-ms}")
    private long jwtAccessExpirationMs;

    @Value("${app.jwt.refresh-expiration-ms}")
    private long jwtRefreshExpirationMs;

    @Transactional
    public AuthDto.AuthResponse register(AuthDto.RegisterRequest request, HttpServletRequest httpRequest) {
        String email = request.getEmail().trim().toLowerCase();
        if (userRepository.existsByEmailIgnoreCase(email)) {
            throw new DuplicateResourceException("An account with email '" + email + "' already exists");
        }

        RoleType roleType = request.getRole() != null ? request.getRole() : RoleType.STUDENT;
        Role role = roleRepository.findByName(roleType)
                .orElseThrow(() -> new ResourceNotFoundException("Role", "name", roleType));

        Department department = null;
        if (request.getDepartmentId() != null) {
            department = departmentRepository.findById(request.getDepartmentId())
                    .orElseThrow(() -> new ResourceNotFoundException("Department", "id", request.getDepartmentId()));
        }

        User user = User.builder()
                .name(request.getName().trim())
                .email(email)
                .phone(request.getPhone())
                .passwordHash(passwordEncoder.encode(request.getPassword()))
                .role(role)
                .department(department)
                .status(UserStatus.ACTIVE)
                .build();

        User savedUser = userRepository.save(user);

        // Populate appropriate profile
        if (roleType == RoleType.STUDENT && request.getRollNumber() != null) {
            StudentProfile profile = StudentProfile.builder()
                    .user(savedUser)
                    .rollNumber(request.getRollNumber().trim())
                    .batch(request.getBatch())
                    .semester(request.getSemester() != null ? request.getSemester() : 1)
                    .section(request.getSection())
                    .build();
            studentProfileRepository.save(profile);
        } else if (roleType == RoleType.FACULTY && request.getEmployeeId() != null) {
            FacultyProfile profile = FacultyProfile.builder()
                    .user(savedUser)
                    .employeeId(request.getEmployeeId().trim())
                    .designation(request.getDesignation() != null ? request.getDesignation() : "Faculty")
                    .build();
            facultyProfileRepository.save(profile);
        } else if (roleType == RoleType.STAFF && request.getEmployeeId() != null) {
            StaffProfile profile = StaffProfile.builder()
                    .user(savedUser)
                    .employeeId(request.getEmployeeId().trim())
                    .designation(request.getDesignation() != null ? request.getDesignation() : "Staff")
                    .build();
            staffProfileRepository.save(profile);
        }

        UserPrincipal userPrincipal = UserPrincipal.create(savedUser);
        String accessToken = tokenProvider.generateAccessToken(userPrincipal);
        RefreshToken refreshToken = createRefreshToken(savedUser, httpRequest);

        auditLogService.recordAction(savedUser.getEmail(), "REGISTER", "USER", savedUser.getId().toString(),
                null, "Registered as " + roleType, getClientIp(httpRequest));

        return buildAuthResponse(savedUser, userPrincipal, accessToken, refreshToken.getTokenHash());
    }

    @Transactional
    public AuthDto.AuthResponse login(AuthDto.LoginRequest request, HttpServletRequest httpRequest) {
        String email = request.getEmail().trim().toLowerCase();

        Authentication authentication = authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(email, request.getPassword())
        );

        UserPrincipal userPrincipal = (UserPrincipal) authentication.getPrincipal();
        User user = userRepository.findById(userPrincipal.getId())
                .orElseThrow(() -> new ResourceNotFoundException("User", "id", userPrincipal.getId()));

        user.setLastLoginAt(Instant.now());
        userRepository.save(user);

        String accessToken = tokenProvider.generateAccessToken(userPrincipal);
        RefreshToken refreshToken = createRefreshToken(user, httpRequest);

        auditLogService.recordAction(user.getEmail(), "LOGIN", "USER", user.getId().toString(),
                null, "Successful login", getClientIp(httpRequest));

        return buildAuthResponse(user, userPrincipal, accessToken, refreshToken.getTokenHash());
    }

    @Transactional
    public AuthDto.AuthResponse refreshToken(AuthDto.RefreshTokenRequest request, HttpServletRequest httpRequest) {
        String tokenStr = request.getRefreshToken().trim();
        RefreshToken refreshToken = refreshTokenRepository.findByTokenHash(tokenStr)
                .orElseThrow(() -> new InvalidTokenException("Invalid refresh token"));

        User user = refreshToken.getUser();

        // Security: Check token reuse
        if (refreshToken.isRevoked()) {
            if (refreshToken.getReplacedByTokenHash() != null) {
                // Token reuse detected! Revoke all tokens for this user
                refreshTokenRepository.revokeAllUserTokens(user, Instant.now());
                log.warn("Refresh token reuse detected for user {}. All sessions revoked!", user.getEmail());
                throw new InvalidTokenException("Security alert: Token reuse detected. Session terminated.");
            }
            throw new InvalidTokenException("Refresh token has been revoked");
        }

        if (refreshToken.isExpired()) {
            refreshToken.setRevokedAt(Instant.now());
            refreshTokenRepository.save(refreshToken);
            throw new InvalidTokenException("Refresh token has expired");
        }

        // Rotate token
        RefreshToken newRefreshToken = createRefreshToken(user, httpRequest);
        refreshToken.setRevokedAt(Instant.now());
        refreshToken.setReplacedByTokenHash(newRefreshToken.getTokenHash());
        refreshTokenRepository.save(refreshToken);

        UserPrincipal userPrincipal = UserPrincipal.create(user);
        String newAccessToken = tokenProvider.generateAccessToken(userPrincipal);

        return buildAuthResponse(user, userPrincipal, newAccessToken, newRefreshToken.getTokenHash());
    }

    @Transactional
    public void logout(AuthDto.LogoutRequest request, UserPrincipal currentUser, HttpServletRequest httpRequest) {
        if (request != null && request.getRefreshToken() != null) {
            refreshTokenRepository.findByTokenHash(request.getRefreshToken().trim())
                    .ifPresent(token -> {
                        token.setRevokedAt(Instant.now());
                        refreshTokenRepository.save(token);
                    });
        } else if (currentUser != null) {
            User user = userRepository.findById(currentUser.getId()).orElse(null);
            if (user != null) {
                refreshTokenRepository.revokeAllUserTokens(user, Instant.now());
            }
        }

        if (currentUser != null) {
            auditLogService.recordAction(currentUser.getEmail(), "LOGOUT", "USER", currentUser.getId().toString(),
                    null, "User logged out", getClientIp(httpRequest));
        }
    }

    @Transactional
    public void forgotPassword(AuthDto.ForgotPasswordRequest request) {
        String email = request.getEmail().trim().toLowerCase();
        userRepository.findByEmailIgnoreCase(email).ifPresent(user -> {
            // Invalidate any existing tokens
            passwordResetTokenRepository.invalidateAllUserTokens(user, Instant.now());

            String tokenStr = tokenProvider.generateSecureRandomToken();
            PasswordResetToken resetToken = PasswordResetToken.builder()
                    .user(user)
                    .tokenHash(tokenStr)
                    .expiresAt(Instant.now().plusSeconds(3600)) // 1 hour validity
                    .build();

            passwordResetTokenRepository.save(resetToken);
            emailService.sendPasswordResetEmail(user.getEmail(), tokenStr);
            log.info("Dispatched password reset token to {}", user.getEmail());
        });
    }

    @Transactional
    public void resetPassword(AuthDto.ResetPasswordRequest request) {
        String tokenStr = request.getToken().trim();
        PasswordResetToken resetToken = passwordResetTokenRepository.findByTokenHash(tokenStr)
                .orElseThrow(() -> new BadRequestException("Invalid or expired password reset token"));

        if (!resetToken.isValid()) {
            throw new BadRequestException("Password reset token is expired or has already been used");
        }

        User user = resetToken.getUser();
        user.setPasswordHash(passwordEncoder.encode(request.getNewPassword()));
        userRepository.save(user);

        resetToken.setUsedAt(Instant.now());
        passwordResetTokenRepository.save(resetToken);

        // Security: Revoke all refresh tokens on password reset
        refreshTokenRepository.revokeAllUserTokens(user, Instant.now());

        auditLogService.recordAction(user.getEmail(), "PASSWORD_RESET", "USER", user.getId().toString(),
                null, "Password reset successfully completed", null);
    }

    @Transactional(readOnly = true)
    public UserDto.DetailResponse getCurrentUser(UserPrincipal currentUser) {
        User user = userRepository.findById(currentUser.getId())
                .orElseThrow(() -> new ResourceNotFoundException("User", "id", currentUser.getId()));

        StudentProfile studentProfile = studentProfileRepository.findByUserId(user.getId()).orElse(null);
        FacultyProfile facultyProfile = facultyProfileRepository.findByUserId(user.getId()).orElse(null);
        StaffProfile staffProfile = staffProfileRepository.findByUserId(user.getId()).orElse(null);

        return UserDto.DetailResponse.fromEntity(user, studentProfile, facultyProfile, staffProfile);
    }

    private RefreshToken createRefreshToken(User user, HttpServletRequest httpRequest) {
        String tokenString = tokenProvider.generateSecureRandomToken();
        RefreshToken refreshToken = RefreshToken.builder()
                .user(user)
                .tokenHash(tokenString)
                .expiresAt(Instant.now().plusMillis(jwtRefreshExpirationMs))
                .clientIp(getClientIp(httpRequest))
                .userAgent(httpRequest != null ? httpRequest.getHeader("User-Agent") : null)
                .build();

        return refreshTokenRepository.save(refreshToken);
    }

    private AuthDto.AuthResponse buildAuthResponse(User user, UserPrincipal userPrincipal, String accessToken, String refreshToken) {
        List<String> permissions = userPrincipal.getAuthorities().stream()
                .map(GrantedAuthority::getAuthority)
                .filter(auth -> !auth.startsWith("ROLE_"))
                .toList();

        return AuthDto.AuthResponse.builder()
                .accessToken(accessToken)
                .refreshToken(refreshToken)
                .tokenType("Bearer")
                .expiresIn(jwtAccessExpirationMs / 1000)
                .user(UserDto.SummaryResponse.fromEntity(user))
                .permissions(permissions)
                .build();
    }

    private String getClientIp(HttpServletRequest request) {
        if (request == null) return null;
        String xForwardedFor = request.getHeader("X-Forwarded-For");
        if (xForwardedFor != null && !xForwardedFor.isBlank()) {
            return xForwardedFor.split(",")[0].trim();
        }
        return request.getRemoteAddr();
    }
}
