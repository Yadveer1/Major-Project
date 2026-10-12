package com.campusos.feedback.dto;

import com.campusos.feedback.model.Feedback;
import com.campusos.feedback.model.FeedbackReferenceType;
import com.campusos.user.dto.UserDto;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.Instant;
import java.util.List;

public class FeedbackDto {

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class Request {
        @NotNull(message = "Rating is required")
        @Min(value = 1, message = "Rating must be at least 1")
        @Max(value = 5, message = "Rating cannot exceed 5")
        private Integer rating;

        private String comment;

        @NotNull(message = "Reference type is required")
        private FeedbackReferenceType referenceType;

        @NotBlank(message = "Reference ID is required")
        private String referenceId;
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class Response {
        private Long id;
        private Integer rating;
        private String comment;
        private UserDto.SummaryResponse submittedBy;
        private FeedbackReferenceType referenceType;
        private String referenceId;
        private Instant createdAt;

        public static Response fromEntity(Feedback entity) {
            return Response.builder()
                    .id(entity.getId())
                    .rating(entity.getRating())
                    .comment(entity.getComment())
                    .submittedBy(UserDto.SummaryResponse.fromEntity(entity.getSubmittedBy()))
                    .referenceType(entity.getReferenceType())
                    .referenceId(entity.getReferenceId())
                    .createdAt(entity.getCreatedAt())
                    .build();
        }
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class SummaryResponse {
        private FeedbackReferenceType referenceType;
        private String referenceId;
        private Double averageRating;
        private int totalReviews;
        private List<Response> reviews;
    }
}
