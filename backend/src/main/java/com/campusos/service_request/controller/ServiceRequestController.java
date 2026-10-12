package com.campusos.service_request.controller;

import com.campusos.common.response.ApiResponse;
import com.campusos.security.CurrentUser;
import com.campusos.security.UserPrincipal;
import com.campusos.service_request.dto.ServiceRequestDto;
import com.campusos.service_request.model.ServiceRequestStatus;
import com.campusos.service_request.service.ServiceRequestService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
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
@RequestMapping("/api/v1/service-requests")
@RequiredArgsConstructor
@Tag(name = "Service Requests", description = "Student and campus service requests, approvals, and fulfillment lifecycle")
@SecurityRequirement(name = "Bearer Authentication")
public class ServiceRequestController {

    private final ServiceRequestService serviceRequestService;

    @GetMapping("/types")
    @Operation(summary = "Get active service types", description = "Returns catalog of available campus services (Bonafide, ID card, leave, etc.)")
    public ResponseEntity<ApiResponse<List<ServiceRequestDto.ServiceTypeResponse>>> getServiceTypes() {
        List<ServiceRequestDto.ServiceTypeResponse> types = serviceRequestService.getActiveServiceTypes();
        return ResponseEntity.ok(ApiResponse.success(types));
    }

    @GetMapping
    @Operation(summary = "Search service requests", description = "Paginated list of service requests with department, staff, and status filters")
    public ResponseEntity<ApiResponse<Page<ServiceRequestDto.Response>>> searchRequests(
            @RequestParam(required = false) Long departmentId,
            @RequestParam(required = false) Long staffId,
            @RequestParam(required = false) ServiceRequestStatus status,
            @RequestParam(required = false) String query,
            @CurrentUser UserPrincipal currentUser,
            @PageableDefault(size = 20, sort = "createdAt") Pageable pageable) {

        Page<ServiceRequestDto.Response> page = serviceRequestService.searchRequests(
                departmentId, staffId, status, query, currentUser, pageable);
        return ResponseEntity.ok(ApiResponse.success(page));
    }

    @GetMapping("/{id}")
    @Operation(summary = "Get service request by ID", description = "Returns service request details along with complete timeline")
    public ResponseEntity<ApiResponse<ServiceRequestDto.Response>> getRequestById(
            @PathVariable Long id,
            @CurrentUser UserPrincipal currentUser) {
        ServiceRequestDto.Response response = serviceRequestService.getRequestById(id, currentUser);
        return ResponseEntity.ok(ApiResponse.success(response));
    }

    @PostMapping
    @Operation(summary = "Submit new service request", description = "Creates a new service request and initializes timeline")
    public ResponseEntity<ApiResponse<ServiceRequestDto.Response>> createRequest(
            @Valid @RequestBody ServiceRequestDto.CreateRequest request,
            @CurrentUser UserPrincipal currentUser) {
        ServiceRequestDto.Response response = serviceRequestService.createRequest(request, currentUser);
        return new ResponseEntity<>(ApiResponse.created("Service request submitted successfully", response), HttpStatus.CREATED);
    }

    @PatchMapping("/{id}/assign")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'ADMIN', 'HOD', 'STAFF')")
    @Operation(summary = "Assign service request to department or staff", description = "Restricted to HOD, Staff, and Admins")
    public ResponseEntity<ApiResponse<ServiceRequestDto.Response>> assignRequest(
            @PathVariable Long id,
            @Valid @RequestBody ServiceRequestDto.AssignRequest request,
            @CurrentUser UserPrincipal currentUser) {
        ServiceRequestDto.Response response = serviceRequestService.assignRequest(id, request, currentUser);
        return ResponseEntity.ok(ApiResponse.success("Service request assigned successfully", response));
    }

    @PatchMapping("/{id}/status")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'ADMIN', 'HOD', 'STAFF')")
    @Operation(summary = "Update service request status", description = "Validates lifecycle transition and records timeline")
    public ResponseEntity<ApiResponse<ServiceRequestDto.Response>> updateStatus(
            @PathVariable Long id,
            @Valid @RequestBody ServiceRequestDto.StatusUpdateRequest request,
            @CurrentUser UserPrincipal currentUser) {
        ServiceRequestDto.Response response = serviceRequestService.updateStatus(id, request, currentUser);
        return ResponseEntity.ok(ApiResponse.success("Service request status updated successfully", response));
    }
}
