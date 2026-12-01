package com.campusos.complaint.dto;

import com.campusos.common.enums.Priority;
import com.campusos.complaint.model.Complaint;
import com.campusos.complaint.model.ComplaintCategory;
import com.campusos.complaint.model.ComplaintComment;
import com.campusos.complaint.model.ComplaintStatus;
import com.campusos.complaint.model.ComplaintTimeline;
import com.campusos.complaint.service.ComplaintClassificationService;
import com.campusos.complaint.service.DuplicateComplaintDetectionService;
import com.campusos.department.dto.DepartmentDto;
import com.campusos.sla.model.SlaStatus;
import com.campusos.user.dto.UserDto;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.Instant;
import java.util.List;

public class ComplaintDto {

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class CreateRequest {
        @NotBlank(message = "Title is required")
        @Size(min = 3, max = 150, message = "Title must be between 3 and 150 characters")
        private String title;

        @NotBlank(message = "Description is required")
        private String description;

        private String categoryCode; // Optional: auto-classified if omitted

        @NotBlank(message = "Location is required")
        private String location;

        private Priority priority; // Optional: auto-classified if omitted
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class AssignRequest {
        private Long departmentId;
        private Long staffId;
        private String remarks;
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class StatusUpdateRequest {
        @NotNull(message = "Status is required")
        private ComplaintStatus status;
        private String note;
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class ReopenRequest {
        @NotBlank(message = "Reopen reason is required")
        private String reason;
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class CommentRequest {
        @NotBlank(message = "Comment text is required")
        private String comment;
        @com.fasterxml.jackson.annotation.JsonProperty("isInternal")
        private boolean isInternal;
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class CategoryResponse {
        private Long id;
        private String code;
        private String name;
        private String description;
        private boolean active;
        private DepartmentDto.Response defaultDepartment;

        public static CategoryResponse fromEntity(ComplaintCategory entity) {
            return CategoryResponse.builder()
                    .id(entity.getId())
                    .code(entity.getCode())
                    .name(entity.getName())
                    .description(entity.getDescription())
                    .active(entity.isActive())
                    .defaultDepartment(entity.getDefaultDepartment() != null
                            ? DepartmentDto.Response.fromEntity(entity.getDefaultDepartment())
                            : null)
                    .build();
        }
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class Response {
        private Long id;
        private String complaintNumber;
        private String title;
        private String description;
        private CategoryResponse category;
        private String location;
        private Priority priority;
        private ComplaintStatus status;
        private SlaStatus slaStatus;
        private Instant dueAt;
        private Instant resolvedAt;
        private UserDto.SummaryResponse reporter;
        private DepartmentDto.Response assignedDepartment;
        private UserDto.SummaryResponse assignedStaff;
        private String resolutionNote;
        private String reopenReason;
        private Instant createdAt;
        private Instant updatedAt;

        private ComplaintClassificationService.ClassificationResult smartClassification;
        private List<DuplicateComplaintDetectionService.DuplicateSuggestion> duplicateSuggestions;
        private List<TimelineResponse> timeline;
        private List<CommentResponse> comments;

        public static Response fromEntity(Complaint entity) {
            return Response.builder()
                    .id(entity.getId())
                    .complaintNumber(entity.getComplaintNumber())
                    .title(entity.getTitle())
                    .description(entity.getDescription())
                    .category(CategoryResponse.fromEntity(entity.getCategory()))
                    .location(entity.getLocation())
                    .priority(entity.getPriority())
                    .status(entity.getStatus())
                    .slaStatus(entity.getSlaStatus())
                    .dueAt(entity.getDueAt())
                    .resolvedAt(entity.getResolvedAt())
                    .reporter(UserDto.SummaryResponse.fromEntity(entity.getReporter()))
                    .assignedDepartment(entity.getAssignedDepartment() != null
                            ? DepartmentDto.Response.fromEntity(entity.getAssignedDepartment())
                            : null)
                    .assignedStaff(entity.getAssignedStaff() != null
                            ? UserDto.SummaryResponse.fromEntity(entity.getAssignedStaff())
                            : null)
                    .resolutionNote(entity.getResolutionNote())
                    .reopenReason(entity.getReopenReason())
                    .createdAt(entity.getCreatedAt())
                    .updatedAt(entity.getUpdatedAt())
                    .build();
        }
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class TimelineResponse {
        private Long id;
        private String action;
        private ComplaintStatus fromStatus;
        private ComplaintStatus toStatus;
        private String actorName;
        private String notes;
        private Instant createdAt;

        public static TimelineResponse fromEntity(ComplaintTimeline entity) {
            return TimelineResponse.builder()
                    .id(entity.getId())
                    .action(entity.getAction())
                    .fromStatus(entity.getFromStatus())
                    .toStatus(entity.getToStatus())
                    .actorName(entity.getActor() != null ? entity.getActor().getName() : "System")
                    .notes(entity.getNotes())
                    .createdAt(entity.getCreatedAt())
                    .build();
        }
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class CommentResponse {
        private Long id;
        private UserDto.SummaryResponse author;
        private String comment;
        @com.fasterxml.jackson.annotation.JsonProperty("isInternal")
        private boolean isInternal;
        private Instant createdAt;

        public static CommentResponse fromEntity(ComplaintComment entity) {
            return CommentResponse.builder()
                    .id(entity.getId())
                    .author(UserDto.SummaryResponse.fromEntity(entity.getAuthor()))
                    .comment(entity.getComment())
                    .isInternal(entity.isInternal())
                    .createdAt(entity.getCreatedAt())
                    .build();
        }
    }
}
