package com.campusos.facility.dto;

import com.campusos.facility.model.Facility;
import com.campusos.facility.model.FacilityStatus;
import com.campusos.facility.model.FacilityType;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.Instant;

public class FacilityDto {

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class Request {
        @NotBlank(message = "Facility name is required")
        @Size(min = 2, max = 100, message = "Name must be between 2 and 100 characters")
        private String name;

        @NotNull(message = "Facility type is required")
        private FacilityType facilityType;

        @NotBlank(message = "Building is required")
        private String building;

        private String floor;

        @NotNull(message = "Capacity is required")
        @Min(value = 1, message = "Capacity must be at least 1")
        private Integer capacity;

        private String description;
        private String equipment;
        private FacilityStatus status;
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class Response {
        private Long id;
        private String name;
        private FacilityType facilityType;
        private String building;
        private String floor;
        private Integer capacity;
        private String description;
        private String equipment;
        private FacilityStatus status;
        private Instant createdAt;
        private Instant updatedAt;

        public static Response fromEntity(Facility entity) {
            return Response.builder()
                    .id(entity.getId())
                    .name(entity.getName())
                    .facilityType(entity.getFacilityType())
                    .building(entity.getBuilding())
                    .floor(entity.getFloor())
                    .capacity(entity.getCapacity())
                    .description(entity.getDescription())
                    .equipment(entity.getEquipment())
                    .status(entity.getStatus())
                    .createdAt(entity.getCreatedAt())
                    .updatedAt(entity.getUpdatedAt())
                    .build();
        }
    }
}
