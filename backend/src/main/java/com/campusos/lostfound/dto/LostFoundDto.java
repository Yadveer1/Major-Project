package com.campusos.lostfound.dto;

import com.campusos.lostfound.model.ClaimStatus;
import com.campusos.lostfound.model.ItemType;
import com.campusos.lostfound.model.LostFoundClaim;
import com.campusos.lostfound.model.LostFoundItem;
import com.campusos.lostfound.model.LostFoundStatus;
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

public class LostFoundDto {

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class ItemCreateRequest {
        @NotNull(message = "Item type (LOST or FOUND) is required")
        private ItemType itemType;

        @NotBlank(message = "Title is required")
        @Size(min = 3, max = 150)
        private String title;

        @NotBlank(message = "Category is required")
        private String category;

        @NotBlank(message = "Description is required")
        private String description;

        @NotBlank(message = "Location is required")
        private String location;

        @NotNull(message = "Date is required")
        private LocalDate itemDate;

        private String imageUrl;
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class ClaimCreateRequest {
        @NotBlank(message = "Proof of ownership description is required")
        private String proofDescription;

        private String contactPhone;
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class ClaimDecisionRequest {
        @NotNull(message = "Approval status is required")
        private Boolean approved;
        private String reviewRemarks;
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class ItemResponse {
        private Long id;
        private ItemType itemType;
        private String title;
        private String category;
        private String description;
        private String location;
        private LocalDate itemDate;
        private String imageUrl;
        private UserDto.SummaryResponse reportedBy;
        private LostFoundStatus status;
        private Instant createdAt;

        public static ItemResponse fromEntity(LostFoundItem entity) {
            return ItemResponse.builder()
                    .id(entity.getId())
                    .itemType(entity.getItemType())
                    .title(entity.getTitle())
                    .category(entity.getCategory())
                    .description(entity.getDescription())
                    .location(entity.getLocation())
                    .itemDate(entity.getItemDate())
                    .imageUrl(entity.getImageUrl())
                    .reportedBy(UserDto.SummaryResponse.fromEntity(entity.getReportedBy()))
                    .status(entity.getStatus())
                    .createdAt(entity.getCreatedAt())
                    .build();
        }
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class ClaimResponse {
        private Long id;
        private Long itemId;
        private String itemTitle;
        private UserDto.SummaryResponse claimant;
        private String proofDescription;
        private String contactPhone;
        private ClaimStatus status;
        private UserDto.SummaryResponse reviewedBy;
        private Instant reviewedAt;
        private String reviewRemarks;
        private Instant createdAt;

        public static ClaimResponse fromEntity(LostFoundClaim entity) {
            return ClaimResponse.builder()
                    .id(entity.getId())
                    .itemId(entity.getItem().getId())
                    .itemTitle(entity.getItem().getTitle())
                    .claimant(UserDto.SummaryResponse.fromEntity(entity.getClaimant()))
                    .proofDescription(entity.getProofDescription())
                    .contactPhone(entity.getContactPhone())
                    .status(entity.getStatus())
                    .reviewedBy(entity.getReviewedBy() != null
                            ? UserDto.SummaryResponse.fromEntity(entity.getReviewedBy())
                            : null)
                    .reviewedAt(entity.getReviewedAt())
                    .reviewRemarks(entity.getReviewRemarks())
                    .createdAt(entity.getCreatedAt())
                    .build();
        }
    }
}
