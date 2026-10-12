package com.campusos.notification.dto;

import com.campusos.notification.model.Notification;
import com.campusos.notification.model.NotificationType;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.Instant;

public class NotificationDto {

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class Response {
        private Long id;
        private NotificationType type;
        private String title;
        private String message;
        private String referenceType;
        private String referenceId;
        private boolean read;
        private Instant createdAt;
        private Instant readAt;

        public static Response fromEntity(Notification entity) {
            return Response.builder()
                    .id(entity.getId())
                    .type(entity.getType())
                    .title(entity.getTitle())
                    .message(entity.getMessage())
                    .referenceType(entity.getReferenceType())
                    .referenceId(entity.getReferenceId())
                    .read(entity.isRead())
                    .createdAt(entity.getCreatedAt())
                    .readAt(entity.getReadAt())
                    .build();
        }
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class CountResponse {
        private long unreadCount;
    }
}
