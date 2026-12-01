package com.campusos.event.dto;

import com.campusos.club.dto.ClubDto;
import com.campusos.department.dto.DepartmentDto;
import com.campusos.event.model.*;
import com.campusos.facility.dto.FacilityDto;
import com.campusos.user.dto.UserDto;
import jakarta.validation.constraints.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.Instant;
import java.time.LocalDate;
import java.time.LocalTime;

public class EventDto {

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class CreateRequest {
        @NotBlank(message = "Title is required")
        @Size(min = 3, max = 150)
        private String title;

        @NotBlank(message = "Description is required")
        private String description;

        private Long clubId;
        private Long departmentId;
        private Long venueFacilityId;
        private String venueName;

        @NotNull(message = "Event date is required")
        @FutureOrPresent(message = "Event date must be today or in the future")
        private LocalDate eventDate;

        @NotNull(message = "Start time is required")
        private LocalTime startTime;

        @NotNull(message = "End time is required")
        private LocalTime endTime;

        @NotNull(message = "Capacity is required")
        @Min(value = 1, message = "Capacity must be at least 1")
        private Integer capacity;

        @NotNull(message = "Registration deadline is required")
        private Instant registrationDeadline;

        private EventType eventType;
        private String rules;
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class StatusUpdateRequest {
        @NotNull(message = "Target status is required")
        private EventStatus status;
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class AttendanceScanRequest {
        @NotBlank(message = "QR token is required")
        private String qrToken;

        @NotNull(message = "Student user ID is required")
        private Long studentId;
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class QrTokenResponse {
        private Long eventId;
        private String eventNumber;
        private String qrToken;
        private String instructions;
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class Response {
        private Long id;
        private String eventNumber;
        private String title;
        private String description;
        private UserDto.SummaryResponse organizer;
        private ClubDto.Response club;
        private DepartmentDto.Response department;
        private FacilityDto.Response venueFacility;
        private String venueName;
        private LocalDate eventDate;
        private LocalTime startTime;
        private LocalTime endTime;
        private Integer capacity;
        private Integer registeredCount;
        private boolean full;
        @com.fasterxml.jackson.annotation.JsonProperty("isRegistered")
        private boolean registered;
        private Instant registrationDeadline;
        private EventType eventType;
        private String rules;
        private EventStatus status;
        private Instant createdAt;

        public static Response fromEntity(Event entity) {
            return Response.builder()
                    .id(entity.getId())
                    .eventNumber(entity.getEventNumber())
                    .title(entity.getTitle())
                    .description(entity.getDescription())
                    .organizer(UserDto.SummaryResponse.fromEntity(entity.getOrganizer()))
                    .club(entity.getClub() != null ? ClubDto.Response.fromEntity(entity.getClub()) : null)
                    .department(entity.getDepartment() != null
                            ? DepartmentDto.Response.fromEntity(entity.getDepartment())
                            : null)
                    .venueFacility(entity.getVenueFacility() != null
                            ? FacilityDto.Response.fromEntity(entity.getVenueFacility())
                            : null)
                    .venueName(entity.getVenueName())
                    .eventDate(entity.getEventDate())
                    .startTime(entity.getStartTime())
                    .endTime(entity.getEndTime())
                    .capacity(entity.getCapacity())
                    .registeredCount(entity.getRegisteredCount())
                    .full(entity.getRegisteredCount() >= entity.getCapacity())
                    .registrationDeadline(entity.getRegistrationDeadline())
                    .eventType(entity.getEventType())
                    .rules(entity.getRules())
                    .status(entity.getStatus())
                    .createdAt(entity.getCreatedAt())
                    .build();
        }
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class RegistrationResponse {
        private Long id;
        private Long eventId;
        private String eventTitle;
        private UserDto.SummaryResponse student;
        private RegistrationStatus status;
        private Instant registeredAt;

        public static RegistrationResponse fromEntity(EventRegistration entity) {
            return RegistrationResponse.builder()
                    .id(entity.getId())
                    .eventId(entity.getEvent().getId())
                    .eventTitle(entity.getEvent().getTitle())
                    .student(UserDto.SummaryResponse.fromEntity(entity.getStudent()))
                    .status(entity.getStatus())
                    .registeredAt(entity.getRegisteredAt())
                    .build();
        }
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class AttendanceResponse {
        private Long id;
        private Long eventId;
        private String eventTitle;
        private UserDto.SummaryResponse student;
        private Instant attendanceTime;
        private AttendanceStatus status;

        public static AttendanceResponse fromEntity(EventAttendance entity) {
            return AttendanceResponse.builder()
                    .id(entity.getId())
                    .eventId(entity.getEvent().getId())
                    .eventTitle(entity.getEvent().getTitle())
                    .student(UserDto.SummaryResponse.fromEntity(entity.getStudent()))
                    .attendanceTime(entity.getAttendanceTime())
                    .status(entity.getStatus())
                    .build();
        }
    }
}
