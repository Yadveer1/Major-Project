package com.campusos.notice.dto;

import com.campusos.common.enums.Priority;
import com.campusos.department.dto.DepartmentDto;
import com.campusos.notice.model.Notice;
import com.campusos.notice.model.NoticeStatus;
import com.campusos.notice.model.NoticeTargetAudience;
import com.campusos.user.dto.UserDto;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.Instant;

public class NoticeDto {

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class Request {
        @NotBlank(message = "Notice title is required")
        @Size(min = 3, max = 200)
        private String title;

        @NotBlank(message = "Notice content is required")
        private String content;

        private Long departmentId;
        private NoticeTargetAudience targetAudience;
        private Integer targetYear;
        private String targetSection;
        private Priority priority;
        private Boolean pinned;
        private Instant expiresAt;
        private NoticeStatus status;
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class Response {
        private Long id;
        private String title;
        private String content;
        private UserDto.SummaryResponse author;
        private DepartmentDto.Response department;
        private NoticeTargetAudience targetAudience;
        private Integer targetYear;
        private String targetSection;
        private Priority priority;
        private boolean pinned;
        private Instant publishedAt;
        private Instant expiresAt;
        private NoticeStatus status;
        private Instant createdAt;

        public static Response fromEntity(Notice entity) {
            return Response.builder()
                    .id(entity.getId())
                    .title(entity.getTitle())
                    .content(entity.getContent())
                    .author(UserDto.SummaryResponse.fromEntity(entity.getAuthor()))
                    .department(entity.getDepartment() != null
                            ? DepartmentDto.Response.fromEntity(entity.getDepartment())
                            : null)
                    .targetAudience(entity.getTargetAudience())
                    .targetYear(entity.getTargetYear())
                    .targetSection(entity.getTargetSection())
                    .priority(entity.getPriority())
                    .pinned(Boolean.TRUE.equals(entity.getPinned()))
                    .publishedAt(entity.getPublishedAt())
                    .expiresAt(entity.getExpiresAt())
                    .status(entity.getStatus())
                    .createdAt(entity.getCreatedAt())
                    .build();
        }
    }
}
