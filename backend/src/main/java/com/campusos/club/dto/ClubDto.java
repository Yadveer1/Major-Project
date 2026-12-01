package com.campusos.club.dto;

import com.campusos.club.model.*;
import com.campusos.common.enums.Priority;
import com.campusos.department.dto.DepartmentDto;
import com.campusos.user.dto.UserDto;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.Instant;
import java.time.LocalDate;
import java.util.List;

public class ClubDto {

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class Request {
        @NotBlank(message = "Club name is required")
        @Size(min = 2, max = 100)
        private String name;

        @NotBlank(message = "Club code is required")
        @Size(min = 2, max = 30)
        private String code;

        private String description;
        private Long departmentId;
        private Long facultyCoordinatorId;
        private Long studentCoordinatorId;
        private String logo;
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class MemberAddRequest {
        @NotNull(message = "User ID is required")
        private Long userId;

        @NotBlank(message = "Position is required")
        private String position;

        private ClubMemberRole roleInClub;
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class RecruitmentCreateRequest {
        @NotBlank(message = "Title is required")
        private String title;

        private String description;

        @NotBlank(message = "Academic year is required")
        private String academicYear;

        @NotNull(message = "Start date is required")
        private LocalDate startDate;

        @NotNull(message = "End date is required")
        private LocalDate endDate;
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class ApplicationCreateRequest {
        @NotBlank(message = "Position applied for is required")
        private String positionApplied;

        private String statement;
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class ApplicationDecisionRequest {
        @NotNull(message = "Target status is required")
        private ClubApplicationStatus status;
        private String remarks;
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class TaskCreateRequest {
        @NotBlank(message = "Title is required")
        private String title;
        private String description;
        private Long assignedToId;
        private LocalDate deadline;
        private Priority priority;
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class Response {
        private Long id;
        private String name;
        private String code;
        private String description;
        private DepartmentDto.Response department;
        private UserDto.SummaryResponse facultyCoordinator;
        private UserDto.SummaryResponse studentCoordinator;
        private String logo;
        private boolean active;
        private long memberCount;
        private List<MemberResponse> members;
        private Instant createdAt;

        public static Response fromEntity(Club entity) {
            return Response.builder()
                    .id(entity.getId())
                    .name(entity.getName())
                    .code(entity.getCode())
                    .description(entity.getDescription())
                    .department(entity.getDepartment() != null
                            ? DepartmentDto.Response.fromEntity(entity.getDepartment())
                            : null)
                    .facultyCoordinator(entity.getFacultyCoordinator() != null
                            ? UserDto.SummaryResponse.fromEntity(entity.getFacultyCoordinator())
                            : null)
                    .studentCoordinator(entity.getStudentCoordinator() != null
                            ? UserDto.SummaryResponse.fromEntity(entity.getStudentCoordinator())
                            : null)
                    .logo(entity.getLogo())
                    .active(entity.isActive())
                    .createdAt(entity.getCreatedAt())
                    .build();
        }
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class MemberResponse {
        private Long id;
        private UserDto.SummaryResponse user;
        private String position;
        private ClubMemberRole roleInClub;
        private LocalDate joinedDate;
        private boolean active;

        public static MemberResponse fromEntity(ClubMember entity) {
            return MemberResponse.builder()
                    .id(entity.getId())
                    .user(UserDto.SummaryResponse.fromEntity(entity.getUser()))
                    .position(entity.getPosition())
                    .roleInClub(entity.getRoleInClub())
                    .joinedDate(entity.getJoinedDate())
                    .active(entity.isActive())
                    .build();
        }
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class RecruitmentResponse {
        private Long id;
        private Long clubId;
        private String clubName;
        private String title;
        private String description;
        private String academicYear;
        private LocalDate startDate;
        private LocalDate endDate;
        private boolean open;

        public static RecruitmentResponse fromEntity(ClubRecruitment entity) {
            return RecruitmentResponse.builder()
                    .id(entity.getId())
                    .clubId(entity.getClub().getId())
                    .clubName(entity.getClub().getName())
                    .title(entity.getTitle())
                    .description(entity.getDescription())
                    .academicYear(entity.getAcademicYear())
                    .startDate(entity.getStartDate())
                    .endDate(entity.getEndDate())
                    .open(entity.isOpen())
                    .build();
        }
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class ApplicationResponse {
        private Long id;
        private Long recruitmentId;
        private String recruitmentTitle;
        private UserDto.SummaryResponse applicant;
        private String positionApplied;
        private String statement;
        private ClubApplicationStatus status;
        private String remarks;
        private Instant createdAt;

        public static ApplicationResponse fromEntity(ClubApplication entity) {
            return ApplicationResponse.builder()
                    .id(entity.getId())
                    .recruitmentId(entity.getRecruitment().getId())
                    .recruitmentTitle(entity.getRecruitment().getTitle())
                    .applicant(UserDto.SummaryResponse.fromEntity(entity.getApplicant()))
                    .positionApplied(entity.getPositionApplied())
                    .statement(entity.getStatement())
                    .status(entity.getStatus())
                    .remarks(entity.getRemarks())
                    .createdAt(entity.getCreatedAt())
                    .build();
        }
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class TaskResponse {
        private Long id;
        private Long clubId;
        private String title;
        private String description;
        private UserDto.SummaryResponse assignedTo;
        private UserDto.SummaryResponse createdBy;
        private LocalDate deadline;
        private Priority priority;
        private ClubTaskStatus status;
        private Instant createdAt;

        public static TaskResponse fromEntity(ClubTask entity) {
            return TaskResponse.builder()
                    .id(entity.getId())
                    .clubId(entity.getClub().getId())
                    .title(entity.getTitle())
                    .description(entity.getDescription())
                    .assignedTo(entity.getAssignedTo() != null
                            ? UserDto.SummaryResponse.fromEntity(entity.getAssignedTo())
                            : null)
                    .createdBy(UserDto.SummaryResponse.fromEntity(entity.getCreatedBy()))
                    .deadline(entity.getDeadline())
                    .priority(entity.getPriority())
                    .status(entity.getStatus())
                    .createdAt(entity.getCreatedAt())
                    .build();
        }
    }
}
