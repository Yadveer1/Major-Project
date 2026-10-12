package com.campusos.service_request.dto;

import com.campusos.common.enums.Priority;
import com.campusos.department.dto.DepartmentDto;
import com.campusos.service_request.model.ServiceRequest;
import com.campusos.service_request.model.ServiceRequestStatus;
import com.campusos.service_request.model.ServiceTimeline;
import com.campusos.service_request.model.ServiceType;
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

public class ServiceRequestDto {

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class CreateRequest {
        @NotNull(message = "Service type ID is required")
        private Long serviceTypeId;

        @NotBlank(message = "Title is required")
        @Size(min = 3, max = 150, message = "Title must be between 3 and 150 characters")
        private String title;

        @NotBlank(message = "Description is required")
        private String description;

        private Priority priority;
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
        @NotNull(message = "Target status is required")
        private ServiceRequestStatus status;
        private String remarks;
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class ServiceTypeResponse {
        private Long id;
        private String code;
        private String name;
        private String description;
        private Integer estimatedDays;
        private boolean requiresApproval;
        private boolean active;
        private DepartmentDto.Response targetDepartment;

        public static ServiceTypeResponse fromEntity(ServiceType entity) {
            return ServiceTypeResponse.builder()
                    .id(entity.getId())
                    .code(entity.getCode())
                    .name(entity.getName())
                    .description(entity.getDescription())
                    .estimatedDays(entity.getEstimatedDays())
                    .requiresApproval(entity.isRequiresApproval())
                    .active(entity.isActive())
                    .targetDepartment(entity.getTargetDepartment() != null
                            ? DepartmentDto.Response.fromEntity(entity.getTargetDepartment())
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
        private String requestNumber;
        private String title;
        private String description;
        private Priority priority;
        private ServiceRequestStatus status;
        private ServiceTypeResponse serviceType;
        private UserDto.SummaryResponse requester;
        private DepartmentDto.Response assignedDepartment;
        private UserDto.SummaryResponse assignedStaff;
        private String remarks;
        private Instant completedAt;
        private Instant createdAt;
        private Instant updatedAt;
        private List<TimelineResponse> timeline;

        public static Response fromEntity(ServiceRequest entity) {
            return Response.builder()
                    .id(entity.getId())
                    .requestNumber(entity.getRequestNumber())
                    .title(entity.getTitle())
                    .description(entity.getDescription())
                    .priority(entity.getPriority())
                    .status(entity.getStatus())
                    .serviceType(ServiceTypeResponse.fromEntity(entity.getServiceType()))
                    .requester(UserDto.SummaryResponse.fromEntity(entity.getRequester()))
                    .assignedDepartment(entity.getAssignedDepartment() != null
                            ? DepartmentDto.Response.fromEntity(entity.getAssignedDepartment())
                            : null)
                    .assignedStaff(entity.getAssignedStaff() != null
                            ? UserDto.SummaryResponse.fromEntity(entity.getAssignedStaff())
                            : null)
                    .remarks(entity.getRemarks())
                    .completedAt(entity.getCompletedAt())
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
        private ServiceRequestStatus fromStatus;
        private ServiceRequestStatus toStatus;
        private String actorName;
        private String notes;
        private Instant createdAt;

        public static TimelineResponse fromEntity(ServiceTimeline entity) {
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
}
