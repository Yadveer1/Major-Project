package com.campusos.notification.controller;

import com.campusos.common.response.ApiResponse;
import com.campusos.notification.dto.NotificationDto;
import com.campusos.notification.service.NotificationService;
import com.campusos.security.CurrentUser;
import com.campusos.security.UserPrincipal;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.web.PageableDefault;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1/notifications")
@RequiredArgsConstructor
@Tag(name = "Notifications", description = "User notifications feed, unread counters, and real-time alerts")
@SecurityRequirement(name = "Bearer Authentication")
public class NotificationController {

    private final NotificationService notificationService;

    @GetMapping
    @Operation(summary = "Get user notifications feed", description = "Returns paginated list of notifications for the current user")
    public ResponseEntity<ApiResponse<Page<NotificationDto.Response>>> getUserNotifications(
            @CurrentUser UserPrincipal currentUser,
            @PageableDefault(size = 20, sort = "createdAt") Pageable pageable) {
        Page<NotificationDto.Response> page = notificationService.getUserNotifications(currentUser, pageable);
        return ResponseEntity.ok(ApiResponse.success(page));
    }

    @GetMapping("/unread-count")
    @Operation(summary = "Get unread notifications count", description = "Returns total count of unread notifications for badge display")
    public ResponseEntity<ApiResponse<NotificationDto.CountResponse>> getUnreadCount(
            @CurrentUser UserPrincipal currentUser) {
        NotificationDto.CountResponse response = notificationService.getUnreadCount(currentUser);
        return ResponseEntity.ok(ApiResponse.success(response));
    }

    @PatchMapping("/{id}/read")
    @Operation(summary = "Mark notification as read")
    public ResponseEntity<ApiResponse<NotificationDto.Response>> markAsRead(
            @PathVariable Long id,
            @CurrentUser UserPrincipal currentUser) {
        NotificationDto.Response response = notificationService.markAsRead(id, currentUser);
        return ResponseEntity.ok(ApiResponse.success("Notification marked as read", response));
    }

    @PostMapping("/read-all")
    @Operation(summary = "Mark all notifications as read")
    public ResponseEntity<ApiResponse<Void>> markAllAsRead(
            @CurrentUser UserPrincipal currentUser) {
        notificationService.markAllAsRead(currentUser);
        return ResponseEntity.ok(ApiResponse.ok("All notifications marked as read"));
    }
}
