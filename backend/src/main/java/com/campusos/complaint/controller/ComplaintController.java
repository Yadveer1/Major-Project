package com.campusos.complaint.controller;

import com.campusos.common.enums.Priority;
import com.campusos.common.response.ApiResponse;
import com.campusos.complaint.dto.ComplaintDto;
import com.campusos.complaint.model.ComplaintStatus;
import com.campusos.complaint.service.ComplaintService;
import com.campusos.security.CurrentUser;
import com.campusos.security.UserPrincipal;
import com.campusos.sla.model.SlaStatus;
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
@RequestMapping("/api/v1/complaints")
@RequiredArgsConstructor
@Tag(name = "Complaints", description = "Complaint lifecycle, automated classification, priority, SLA tracking, and resolution")
@SecurityRequirement(name = "Bearer Authentication")
public class ComplaintController {

    private final ComplaintService complaintService;

    @GetMapping("/categories")
    @Operation(summary = "Get complaint categories", description = "Returns active catalog of complaint categories")
    public ResponseEntity<ApiResponse<List<ComplaintDto.CategoryResponse>>> getCategories() {
        return ResponseEntity.ok(ApiResponse.success(complaintService.getActiveCategories()));
    }

    @GetMapping
    @Operation(summary = "Search and filter complaints", description = "Paginated listing with category, priority, status, and SLA filters")
    public ResponseEntity<ApiResponse<Page<ComplaintDto.Response>>> searchComplaints(
            @RequestParam(required = false) Long categoryId,
            @RequestParam(required = false) Long departmentId,
            @RequestParam(required = false) Long staffId,
            @RequestParam(required = false) Priority priority,
            @RequestParam(required = false) ComplaintStatus status,
            @RequestParam(required = false) SlaStatus slaStatus,
            @RequestParam(required = false) String query,
            @CurrentUser UserPrincipal currentUser,
            @PageableDefault(size = 20, sort = "createdAt") Pageable pageable) {

        Page<ComplaintDto.Response> page = complaintService.searchComplaints(
                categoryId, departmentId, staffId, priority, status, slaStatus, query, currentUser, pageable);
        return ResponseEntity.ok(ApiResponse.success(page));
    }

    @GetMapping("/{id}")
    @Operation(summary = "Get complaint by ID", description = "Returns complaint details with timeline and threaded comments")
    public ResponseEntity<ApiResponse<ComplaintDto.Response>> getComplaintById(
            @PathVariable Long id,
            @CurrentUser UserPrincipal currentUser) {
        ComplaintDto.Response response = complaintService.getComplaintById(id, currentUser);
        return ResponseEntity.ok(ApiResponse.success(response));
    }

    @PostMapping
    @Operation(summary = "File a new complaint", description = "Files a complaint with smart automatic category/priority classification and duplicate detection")
    public ResponseEntity<ApiResponse<ComplaintDto.Response>> createComplaint(
            @Valid @RequestBody ComplaintDto.CreateRequest request,
            @CurrentUser UserPrincipal currentUser) {
        ComplaintDto.Response response = complaintService.createComplaint(request, currentUser);
        return new ResponseEntity<>(ApiResponse.created("Complaint submitted successfully", response), HttpStatus.CREATED);
    }

    @PatchMapping("/{id}/assign")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'ADMIN', 'HOD', 'STAFF')")
    @Operation(summary = "Assign complaint", description = "Assigns complaint to department or designated staff")
    public ResponseEntity<ApiResponse<ComplaintDto.Response>> assignComplaint(
            @PathVariable Long id,
            @Valid @RequestBody ComplaintDto.AssignRequest request,
            @CurrentUser UserPrincipal currentUser) {
        ComplaintDto.Response response = complaintService.assignComplaint(id, request, currentUser);
        return ResponseEntity.ok(ApiResponse.success("Complaint assigned successfully", response));
    }

    @PatchMapping("/{id}/status")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'ADMIN', 'HOD', 'STAFF')")
    @Operation(summary = "Update complaint status", description = "Transitions status (IN_PROGRESS, RESOLVED, etc.) and records resolution note")
    public ResponseEntity<ApiResponse<ComplaintDto.Response>> updateStatus(
            @PathVariable Long id,
            @Valid @RequestBody ComplaintDto.StatusUpdateRequest request,
            @CurrentUser UserPrincipal currentUser) {
        ComplaintDto.Response response = complaintService.updateStatus(id, request, currentUser);
        return ResponseEntity.ok(ApiResponse.success("Complaint status updated successfully", response));
    }

    @PostMapping("/{id}/reopen")
    @Operation(summary = "Reopen a resolved complaint", description = "Reopens a complaint if satisfaction is not achieved, resetting SLA")
    public ResponseEntity<ApiResponse<ComplaintDto.Response>> reopenComplaint(
            @PathVariable Long id,
            @Valid @RequestBody ComplaintDto.ReopenRequest request,
            @CurrentUser UserPrincipal currentUser) {
        ComplaintDto.Response response = complaintService.reopenComplaint(id, request, currentUser);
        return ResponseEntity.ok(ApiResponse.success("Complaint reopened successfully", response));
    }

    @PostMapping("/{id}/comments")
    @Operation(summary = "Add comment to complaint", description = "Posts a public comment or internal staff note to the complaint thread")
    public ResponseEntity<ApiResponse<ComplaintDto.CommentResponse>> addComment(
            @PathVariable Long id,
            @Valid @RequestBody ComplaintDto.CommentRequest request,
            @CurrentUser UserPrincipal currentUser) {
        ComplaintDto.CommentResponse response = complaintService.addComment(id, request, currentUser);
        return new ResponseEntity<>(ApiResponse.created("Comment added successfully", response), HttpStatus.CREATED);
    }
}
