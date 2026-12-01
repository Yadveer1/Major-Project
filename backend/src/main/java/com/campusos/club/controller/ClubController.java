package com.campusos.club.controller;

import com.campusos.club.dto.ClubDto;
import com.campusos.club.model.ClubTaskStatus;
import com.campusos.club.service.ClubService;
import com.campusos.common.response.ApiResponse;
import com.campusos.security.CurrentUser;
import com.campusos.security.UserPrincipal;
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
@RequestMapping("/api/v1/clubs")
@RequiredArgsConstructor
@Tag(name = "Clubs", description = "Student clubs, member registries, recruitments, and task board management")
public class ClubController {

    private final ClubService clubService;

    @GetMapping
    @Operation(summary = "Search clubs", description = "Paginated list of active student clubs")
    public ResponseEntity<ApiResponse<Page<ClubDto.Response>>> searchClubs(
            @RequestParam(required = false) Long departmentId,
            @RequestParam(required = false) Boolean active,
            @RequestParam(required = false) String query,
            @PageableDefault(size = 20, sort = "name") Pageable pageable) {
        Page<ClubDto.Response> page = clubService.searchClubs(departmentId, active, query, pageable);
        return ResponseEntity.ok(ApiResponse.success(page));
    }

    @GetMapping("/{id}")
    @Operation(summary = "Get club details and roster")
    public ResponseEntity<ApiResponse<ClubDto.Response>> getClubById(@PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.success(clubService.getClubById(id)));
    }

    @PostMapping
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'ADMIN', 'CLUB_COORDINATOR')")
    @SecurityRequirement(name = "Bearer Authentication")
    @Operation(summary = "Create club", description = "Register a new student club or organization")
    public ResponseEntity<ApiResponse<ClubDto.Response>> createClub(
            @Valid @RequestBody ClubDto.Request request,
            @CurrentUser UserPrincipal currentUser) {
        ClubDto.Response response = clubService.createClub(request, currentUser);
        return new ResponseEntity<>(ApiResponse.created("Club created successfully", response), HttpStatus.CREATED);
    }

    @PostMapping("/{id}/members")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'ADMIN', 'CLUB_COORDINATOR')")
    @SecurityRequirement(name = "Bearer Authentication")
    @Operation(summary = "Add member to club", description = "Add a registered user to the club roster")
    public ResponseEntity<ApiResponse<ClubDto.MemberResponse>> addMember(
            @PathVariable Long id,
            @Valid @RequestBody ClubDto.MemberAddRequest request,
            @CurrentUser UserPrincipal currentUser) {
        ClubDto.MemberResponse response = clubService.addMember(id, request, currentUser);
        return new ResponseEntity<>(ApiResponse.created("Member added successfully", response), HttpStatus.CREATED);
    }

    @PostMapping("/{id}/recruitments")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'ADMIN', 'CLUB_COORDINATOR')")
    @SecurityRequirement(name = "Bearer Authentication")
    @Operation(summary = "Publish recruitment drive", description = "Open a new club recruitment drive for students")
    public ResponseEntity<ApiResponse<ClubDto.RecruitmentResponse>> createRecruitment(
            @PathVariable Long id,
            @Valid @RequestBody ClubDto.RecruitmentCreateRequest request,
            @CurrentUser UserPrincipal currentUser) {
        ClubDto.RecruitmentResponse response = clubService.createRecruitment(id, request, currentUser);
        return new ResponseEntity<>(ApiResponse.created("Recruitment drive published successfully", response), HttpStatus.CREATED);
    }

    @GetMapping("/{id}/recruitments")
    public ResponseEntity<ApiResponse<List<ClubDto.RecruitmentResponse>>> getRecruitments(@PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.success(clubService.getRecruitments(id)));
    }

    @PostMapping("/recruitments/{recruitmentId}/apply")
    @SecurityRequirement(name = "Bearer Authentication")
    @Operation(summary = "Apply for club position", description = "Student application for an open recruitment drive")
    public ResponseEntity<ApiResponse<ClubDto.ApplicationResponse>> applyForClub(
            @PathVariable Long recruitmentId,
            @Valid @RequestBody ClubDto.ApplicationCreateRequest request,
            @CurrentUser UserPrincipal currentUser) {
        ClubDto.ApplicationResponse response = clubService.applyForClub(recruitmentId, request, currentUser);
        return new ResponseEntity<>(ApiResponse.created("Application submitted successfully", response), HttpStatus.CREATED);
    }

    @GetMapping("/recruitments/{recruitmentId}/applications")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'ADMIN', 'CLUB_COORDINATOR')")
    public ResponseEntity<ApiResponse<List<ClubDto.ApplicationResponse>>> getApplications(
            @PathVariable Long recruitmentId, @CurrentUser UserPrincipal currentUser) {
        return ResponseEntity.ok(ApiResponse.success(clubService.getApplications(recruitmentId, currentUser)));
    }

    @PatchMapping("/applications/{applicationId}/decision")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'ADMIN', 'CLUB_COORDINATOR')")
    @SecurityRequirement(name = "Bearer Authentication")
    @Operation(summary = "Decide on recruitment application", description = "Shortlist, select, or reject applicant")
    public ResponseEntity<ApiResponse<ClubDto.ApplicationResponse>> decideApplication(
            @PathVariable Long applicationId,
            @Valid @RequestBody ClubDto.ApplicationDecisionRequest request,
            @CurrentUser UserPrincipal currentUser) {
        ClubDto.ApplicationResponse response = clubService.decideApplication(applicationId, request, currentUser);
        return ResponseEntity.ok(ApiResponse.success("Application decision saved successfully", response));
    }

    @PostMapping("/{id}/tasks")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'ADMIN', 'CLUB_COORDINATOR')")
    @SecurityRequirement(name = "Bearer Authentication")
    @Operation(summary = "Create club task", description = "Assign an operational task to a club member")
    public ResponseEntity<ApiResponse<ClubDto.TaskResponse>> createTask(
            @PathVariable Long id,
            @Valid @RequestBody ClubDto.TaskCreateRequest request,
            @CurrentUser UserPrincipal currentUser) {
        ClubDto.TaskResponse response = clubService.createTask(id, request, currentUser);
        return new ResponseEntity<>(ApiResponse.created("Task created successfully", response), HttpStatus.CREATED);
    }

    @GetMapping("/{id}/tasks")
    @SecurityRequirement(name = "Bearer Authentication")
    @Operation(summary = "Get club task board", description = "View tasks for a club")
    public ResponseEntity<ApiResponse<List<ClubDto.TaskResponse>>> getClubTasks(@PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.success(clubService.getClubTasks(id)));
    }

    @PatchMapping("/tasks/{taskId}/status")
    @SecurityRequirement(name = "Bearer Authentication")
    @Operation(summary = "Update task status", description = "Update Kanban status (TODO, IN_PROGRESS, REVIEW, COMPLETED)")
    public ResponseEntity<ApiResponse<ClubDto.TaskResponse>> updateTaskStatus(
            @PathVariable Long taskId,
            @RequestParam ClubTaskStatus status,
            @CurrentUser UserPrincipal currentUser) {
        ClubDto.TaskResponse response = clubService.updateTaskStatus(taskId, status, currentUser);
        return ResponseEntity.ok(ApiResponse.success("Task status updated successfully", response));
    }
}
