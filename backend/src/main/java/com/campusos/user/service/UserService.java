package com.campusos.user.service;

import com.campusos.audit.service.AuditLogService;
import com.campusos.auth.repository.RefreshTokenRepository;
import com.campusos.common.exception.BadRequestException;
import com.campusos.common.exception.ForbiddenException;
import com.campusos.common.exception.ResourceNotFoundException;
import com.campusos.department.model.Department;
import com.campusos.department.repository.DepartmentRepository;
import com.campusos.security.UserPrincipal;
import com.campusos.user.dto.UserDto;
import com.campusos.user.model.*;
import com.campusos.user.repository.*;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;

@Slf4j
@Service
@RequiredArgsConstructor
public class UserService {

    private final UserRepository userRepository;
    private final RoleRepository roleRepository;
    private final DepartmentRepository departmentRepository;
    private final StudentProfileRepository studentProfileRepository;
    private final FacultyProfileRepository facultyProfileRepository;
    private final StaffProfileRepository staffProfileRepository;
    private final RefreshTokenRepository refreshTokenRepository;
    private final PasswordEncoder passwordEncoder;
    private final AuditLogService auditLogService;

    @Transactional(readOnly = true)
    public Page<UserDto.SummaryResponse> searchUsers(String query, RoleType role, Long deptId, UserStatus status, Pageable pageable) {
        return userRepository.searchUsers(query, role, deptId, status, pageable)
                .map(UserDto.SummaryResponse::fromEntity);
    }

    @Transactional(readOnly = true)
    public UserDto.DetailResponse getUserById(Long id, UserPrincipal currentUser) {
        // Normal user can only view their own full profile unless Admin/Staff/HOD
        if (!isPrivileged(currentUser) && !currentUser.getId().equals(id)) {
            throw new ForbiddenException("You are not authorized to view another user's full profile");
        }

        User user = userRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("User", "id", id));

        StudentProfile studentProfile = studentProfileRepository.findByUserId(user.getId()).orElse(null);
        FacultyProfile facultyProfile = facultyProfileRepository.findByUserId(user.getId()).orElse(null);
        StaffProfile staffProfile = staffProfileRepository.findByUserId(user.getId()).orElse(null);

        return UserDto.DetailResponse.fromEntity(user, studentProfile, facultyProfile, staffProfile);
    }

    @Transactional(readOnly = true)
    public User getUserEntity(Long id) {
        return userRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("User", "id", id));
    }

    @Transactional
    public UserDto.SummaryResponse updateUserProfile(Long id, UserDto.UpdateRequest request, UserPrincipal currentUser) {
        if (!currentUser.getId().equals(id) && !isPrivileged(currentUser)) {
            throw new ForbiddenException("You cannot update another user's profile");
        }

        User user = getUserEntity(id);
        user.setName(request.getName().trim());
        if (request.getPhone() != null) {
            user.setPhone(request.getPhone().trim());
        }
        if (request.getProfileImage() != null) {
            user.setProfileImage(request.getProfileImage());
        }

        User updated = userRepository.save(user);
        auditLogService.recordAction(currentUser.getEmail(), "UPDATE_PROFILE", "USER", id.toString(),
                null, "Profile updated", null);

        return UserDto.SummaryResponse.fromEntity(updated);
    }

    @Transactional
    public UserDto.SummaryResponse updateUserStatus(Long id, UserStatus newStatus, UserPrincipal currentUser) {
        User user = getUserEntity(id);
        UserStatus oldStatus = user.getStatus();
        user.setStatus(newStatus);

        if (newStatus == UserStatus.SUSPENDED || newStatus == UserStatus.INACTIVE) {
            refreshTokenRepository.revokeAllUserTokens(user, Instant.now());
        }

        User updated = userRepository.save(user);
        auditLogService.recordAction(currentUser.getEmail(), "UPDATE_STATUS", "USER", id.toString(),
                oldStatus.name(), newStatus.name(), null);

        return UserDto.SummaryResponse.fromEntity(updated);
    }

    @Transactional
    public UserDto.SummaryResponse updateUserRole(Long id, UserDto.RoleUpdateRequest request, UserPrincipal currentUser) {
        User user = getUserEntity(id);
        Role role = roleRepository.findByName(request.getRole())
                .orElseThrow(() -> new ResourceNotFoundException("Role", "name", request.getRole()));

        String oldRole = user.getRole().getName().name();
        user.setRole(role);

        if (request.getDepartmentId() != null) {
            Department department = departmentRepository.findById(request.getDepartmentId())
                    .orElseThrow(() -> new ResourceNotFoundException("Department", "id", request.getDepartmentId()));
            user.setDepartment(department);
        }

        User updated = userRepository.save(user);
        auditLogService.recordAction(currentUser.getEmail(), "UPDATE_ROLE", "USER", id.toString(),
                oldRole, request.getRole().name(), null);

        return UserDto.SummaryResponse.fromEntity(updated);
    }

    @Transactional
    public void changePassword(Long id, UserDto.PasswordChangeRequest request, UserPrincipal currentUser) {
        if (!currentUser.getId().equals(id)) {
            throw new ForbiddenException("You cannot change another user's password directly");
        }

        User user = getUserEntity(id);
        if (!passwordEncoder.matches(request.getCurrentPassword(), user.getPasswordHash())) {
            throw new BadRequestException("Current password does not match");
        }

        user.setPasswordHash(passwordEncoder.encode(request.getNewPassword()));
        userRepository.save(user);

        refreshTokenRepository.revokeAllUserTokens(user, Instant.now());
        auditLogService.recordAction(user.getEmail(), "CHANGE_PASSWORD", "USER", id.toString(),
                null, "Password changed successfully", null);
    }

    private boolean isPrivileged(UserPrincipal user) {
        return user.getRole().equals(RoleType.SUPER_ADMIN.name()) ||
                user.getRole().equals(RoleType.ADMIN.name()) ||
                user.getRole().equals(RoleType.HOD.name());
    }
}
