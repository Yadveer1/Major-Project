package com.campusos.booking.dto;

import com.campusos.booking.model.BookingStatus;
import com.campusos.booking.model.FacilityBooking;
import com.campusos.facility.dto.FacilityDto;
import com.campusos.user.dto.UserDto;
import jakarta.validation.constraints.FutureOrPresent;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.Instant;
import java.time.LocalDate;
import java.time.LocalTime;
import java.util.List;

public class BookingDto {

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class CreateRequest {
        @NotNull(message = "Facility ID is required")
        private Long facilityId;

        @NotBlank(message = "Purpose is required")
        private String purpose;

        @NotNull(message = "Booking date is required")
        @FutureOrPresent(message = "Booking date must be today or in the future")
        private LocalDate bookingDate;

        @NotNull(message = "Start time is required")
        private LocalTime startTime;

        @NotNull(message = "End time is required")
        private LocalTime endTime;
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class ApprovalRequest {
        @NotNull(message = "Approval decision is required")
        private Boolean approved;
        private String rejectionReason;
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class AvailabilityResponse {
        private boolean available;
        private String message;
        private List<ScheduleSlot> existingBookings;
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class ScheduleSlot {
        private LocalTime startTime;
        private LocalTime endTime;
        private BookingStatus status;
        private String purpose;
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class Response {
        private Long id;
        private FacilityDto.Response facility;
        private UserDto.SummaryResponse requester;
        private String purpose;
        private LocalDate bookingDate;
        private LocalTime startTime;
        private LocalTime endTime;
        private BookingStatus status;
        private UserDto.SummaryResponse approvedBy;
        private Instant approvedAt;
        private String rejectionReason;
        private Instant createdAt;
        private Instant updatedAt;

        public static Response fromEntity(FacilityBooking entity) {
            return Response.builder()
                    .id(entity.getId())
                    .facility(FacilityDto.Response.fromEntity(entity.getFacility()))
                    .requester(UserDto.SummaryResponse.fromEntity(entity.getRequester()))
                    .purpose(entity.getPurpose())
                    .bookingDate(entity.getBookingDate())
                    .startTime(entity.getStartTime())
                    .endTime(entity.getEndTime())
                    .status(entity.getStatus())
                    .approvedBy(entity.getApprovedBy() != null
                            ? UserDto.SummaryResponse.fromEntity(entity.getApprovedBy())
                            : null)
                    .approvedAt(entity.getApprovedAt())
                    .rejectionReason(entity.getRejectionReason())
                    .createdAt(entity.getCreatedAt())
                    .updatedAt(entity.getUpdatedAt())
                    .build();
        }
    }
}
