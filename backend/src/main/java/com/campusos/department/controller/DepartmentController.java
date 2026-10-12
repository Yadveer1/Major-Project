package com.campusos.department.controller;

import com.campusos.common.response.ApiResponse;
import com.campusos.department.dto.DepartmentDto;
import com.campusos.department.model.DepartmentStatus;
import com.campusos.department.service.DepartmentService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.web.PageableDefault;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/departments")
@RequiredArgsConstructor
@Tag(name = "Departments", description = "Department management APIs")
public class DepartmentController {

    private final DepartmentService departmentService;

    @GetMapping
    @Operation(summary = "Get paginated list of departments", description = "Supports filtering by active/inactive status")
    public ResponseEntity<ApiResponse<Page<DepartmentDto.Response>>> getDepartments(
            @RequestParam(required = false) DepartmentStatus status,
            @PageableDefault(size = 20, sort = "name") Pageable pageable) {
        Page<DepartmentDto.Response> page = departmentService.getDepartments(status, pageable);
        return ResponseEntity.ok(ApiResponse.success(page));
    }

    @GetMapping("/active")
    @Operation(summary = "Get all active departments", description = "Returns active departments list without pagination")
    public ResponseEntity<ApiResponse<List<DepartmentDto.Response>>> getActiveDepartments() {
        return ResponseEntity.ok(ApiResponse.success(departmentService.getActiveDepartments()));
    }

    @GetMapping("/{id}")
    @Operation(summary = "Get department by ID")
    public ResponseEntity<ApiResponse<DepartmentDto.Response>> getDepartmentById(@PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.success(departmentService.getDepartmentById(id)));
    }

    @PostMapping
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'ADMIN')")
    @Operation(summary = "Create department", description = "Restricted to ADMIN and SUPER_ADMIN")
    public ResponseEntity<ApiResponse<DepartmentDto.Response>> createDepartment(
            @Valid @RequestBody DepartmentDto.Request request) {
        DepartmentDto.Response response = departmentService.createDepartment(request);
        return new ResponseEntity<>(ApiResponse.created("Department created successfully", response), HttpStatus.CREATED);
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'ADMIN')")
    @Operation(summary = "Update department details", description = "Restricted to ADMIN and SUPER_ADMIN")
    public ResponseEntity<ApiResponse<DepartmentDto.Response>> updateDepartment(
            @PathVariable Long id,
            @Valid @RequestBody DepartmentDto.Request request) {
        DepartmentDto.Response response = departmentService.updateDepartment(id, request);
        return ResponseEntity.ok(ApiResponse.success("Department updated successfully", response));
    }

    @PatchMapping("/{id}/status")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'ADMIN')")
    @Operation(summary = "Toggle department status", description = "Restricted to ADMIN and SUPER_ADMIN")
    public ResponseEntity<ApiResponse<DepartmentDto.Response>> updateDepartmentStatus(
            @PathVariable Long id,
            @Valid @RequestBody DepartmentDto.StatusUpdateRequest request) {
        DepartmentDto.Response response = departmentService.updateDepartmentStatus(id, request.getStatus());
        return ResponseEntity.ok(ApiResponse.success("Department status updated successfully", response));
    }
}
