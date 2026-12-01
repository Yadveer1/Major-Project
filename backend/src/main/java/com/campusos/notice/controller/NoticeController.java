package com.campusos.notice.controller;

import com.campusos.common.response.ApiResponse;
import com.campusos.notice.dto.NoticeDto;
import com.campusos.notice.model.NoticeStatus;
import com.campusos.notice.model.NoticeTargetAudience;
import com.campusos.notice.service.NoticeService;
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

@RestController
@RequestMapping("/api/v1/notices")
@RequiredArgsConstructor
@Tag(name = "Notices", description = "Campus announcements, audience-targeted circulars, and official notices")
public class NoticeController {

    private final NoticeService noticeService;

    @GetMapping
    @Operation(summary = "Get notices feed", description = "Returns active notices filtered for the current authenticated user's audience and department")
    public ResponseEntity<ApiResponse<Page<NoticeDto.Response>>> getNotices(
            @CurrentUser UserPrincipal currentUser,
            @PageableDefault(size = 20, sort = "publishedAt") Pageable pageable) {
        Page<NoticeDto.Response> page = noticeService.getVisibleNotices(currentUser, pageable);
        return ResponseEntity.ok(ApiResponse.success(page));
    }

    @GetMapping("/admin/all")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'ADMIN', 'HOD', 'FACULTY')")
    @SecurityRequirement(name = "Bearer Authentication")
    @Operation(summary = "Search all notices", description = "Administrative query across all notice drafts, published, and archived notices")
    public ResponseEntity<ApiResponse<Page<NoticeDto.Response>>> searchAllNotices(
            @RequestParam(required = false) NoticeStatus status,
            @RequestParam(required = false) NoticeTargetAudience audience,
            @RequestParam(required = false) Long departmentId,
            @RequestParam(required = false) String query,
            @PageableDefault(size = 20, sort = "createdAt") Pageable pageable) {
        Page<NoticeDto.Response> page = noticeService.searchAllNotices(status, audience, departmentId, query, pageable);
        return ResponseEntity.ok(ApiResponse.success(page));
    }

    @GetMapping("/{id}")
    @Operation(summary = "Get notice details by ID")
    public ResponseEntity<ApiResponse<NoticeDto.Response>> getNoticeById(@PathVariable Long id, @CurrentUser UserPrincipal currentUser) {
        return ResponseEntity.ok(ApiResponse.success(noticeService.getNoticeById(id, currentUser)));
    }

    @PostMapping
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'ADMIN', 'HOD', 'FACULTY')")
    @SecurityRequirement(name = "Bearer Authentication")
    @Operation(summary = "Publish notice", description = "Post an official campus announcement with target audience filtering")
    public ResponseEntity<ApiResponse<NoticeDto.Response>> createNotice(
            @Valid @RequestBody NoticeDto.Request request,
            @CurrentUser UserPrincipal currentUser) {
        NoticeDto.Response response = noticeService.createNotice(request, currentUser);
        return new ResponseEntity<>(ApiResponse.created("Notice published successfully", response), HttpStatus.CREATED);
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'ADMIN', 'HOD')")
    @SecurityRequirement(name = "Bearer Authentication")
    @Operation(summary = "Update notice", description = "Modify an existing campus notice")
    public ResponseEntity<ApiResponse<NoticeDto.Response>> updateNotice(
            @PathVariable Long id,
            @Valid @RequestBody NoticeDto.Request request,
            @CurrentUser UserPrincipal currentUser) {
        NoticeDto.Response response = noticeService.updateNotice(id, request, currentUser);
        return ResponseEntity.ok(ApiResponse.success("Notice updated successfully", response));
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'ADMIN', 'HOD')")
    @SecurityRequirement(name = "Bearer Authentication")
    @Operation(summary = "Delete notice", description = "Deletes notice from system")
    public ResponseEntity<ApiResponse<Void>> deleteNotice(
            @PathVariable Long id,
            @CurrentUser UserPrincipal currentUser) {
        noticeService.deleteNotice(id, currentUser);
        return ResponseEntity.ok(ApiResponse.ok("Notice deleted successfully"));
    }
}
