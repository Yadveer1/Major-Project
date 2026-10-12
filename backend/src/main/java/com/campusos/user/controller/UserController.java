package com.campusos.user.controller;

import com.campusos.common.response.ApiResponse;
import com.campusos.security.CurrentUser;
import com.campusos.security.UserPrincipal;
import com.campusos.user.dto.UserDto;
import com.campusos.user.model.RoleType;
import com.campusos.user.model.UserStatus;
import com.campusos.user.service.UserService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.web.PageableDefault;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1/users")
@RequiredArgsConstructor
@Tag(name = "Users", description = "User management, profiles, status, and role administration")
@SecurityRequirement(name = "Bearer Authentication")
public class UserController {

    private final UserService userService;

    @GetMapping
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'ADMIN', 'HOD')")
    @Operation(summary = "Search users", description = "Paginated search across users by name, email, role, department, and status")
    public ResponseEntity<ApiResponse<Page<UserDto.SummaryResponse>>> searchUsers(
            @RequestParam(required = false) String query,
            @RequestParam(required = false) RoleType role,
            @RequestParam(required = false) Long departmentId,
            @RequestParam(required = false) UserStatus status,
            @PageableDefault(size = 20, sort = "name") Pageable pageable) {
        Page<UserDto.SummaryResponse> users = userService.searchUsers(query, role, departmentId, status, pageable);
        return ResponseEntity.ok(ApiResponse.success(users));
    }

    @GetMapping("/{id}")
    @Operation(summary = "Get user by ID", description = "Returns detailed user profile including student/faculty profile data")
    public ResponseEntity<ApiResponse<UserDto.DetailResponse>> getUserById(
            @PathVariable Long id,
            @CurrentUser UserPrincipal currentUser) {
        UserDto.DetailResponse response = userService.getUserById(id, currentUser);
        return ResponseEntity.ok(ApiResponse.success(response));
    }

    @PutMapping("/{id}")
    @Operation(summary = "Update user profile", description = "Update basic profile information (name, phone, avatar)")
    public ResponseEntity<ApiResponse<UserDto.SummaryResponse>> updateUserProfile(
            @PathVariable Long id,
            @Valid @RequestBody UserDto.UpdateRequest request,
            @CurrentUser UserPrincipal currentUser) {
        UserDto.SummaryResponse response = userService.updateUserProfile(id, request, currentUser);
        return ResponseEntity.ok(ApiResponse.success("Profile updated successfully", response));
    }

    @PatchMapping("/{id}/status")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'ADMIN')")
    @Operation(summary = "Update user account status", description = "Activate, deactivate, or suspend a user account")
    public ResponseEntity<ApiResponse<UserDto.SummaryResponse>> updateUserStatus(
            @PathVariable Long id,
            @Valid @RequestBody UserDto.StatusUpdateRequest request,
            @CurrentUser UserPrincipal currentUser) {
        UserDto.SummaryResponse response = userService.updateUserStatus(id, request.getStatus(), currentUser);
        return ResponseEntity.ok(ApiResponse.success("User status updated successfully", response));
    }

    @PatchMapping("/{id}/role")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'ADMIN')")
    @Operation(summary = "Update user role and department", description = "Change user system role and assigned department")
    public ResponseEntity<ApiResponse<UserDto.SummaryResponse>> updateUserRole(
            @PathVariable Long id,
            @Valid @RequestBody UserDto.RoleUpdateRequest request,
            @CurrentUser UserPrincipal currentUser) {
        UserDto.SummaryResponse response = userService.updateUserRole(id, request, currentUser);
        return ResponseEntity.ok(ApiResponse.success("User role updated successfully", response));
    }

    @PostMapping("/{id}/change-password")
    @Operation(summary = "Change own password", description = "Allows user to change password by verifying existing password")
    public ResponseEntity<ApiResponse<Void>> changePassword(
            @PathVariable Long id,
            @Valid @RequestBody UserDto.PasswordChangeRequest request,
            @CurrentUser UserPrincipal currentUser) {
        userService.changePassword(id, request, currentUser);
        return ResponseEntity.ok(ApiResponse.ok("Password changed successfully. Please login again."));
    }
}
