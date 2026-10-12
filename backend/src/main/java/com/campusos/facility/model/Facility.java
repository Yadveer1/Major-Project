package com.campusos.facility.model;

import com.campusos.common.entity.BaseEntity;
import jakarta.persistence.*;
import lombok.*;

@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Entity
@Table(name = "facilities", indexes = {
        @Index(name = "idx_fac_name", columnList = "name"),
        @Index(name = "idx_fac_type", columnList = "facility_type"),
        @Index(name = "idx_fac_status", columnList = "status")
})
public class Facility extends BaseEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "name", nullable = false, length = 100)
    private String name;

    @Enumerated(EnumType.STRING)
    @Column(name = "facility_type", nullable = false, length = 40)
    private FacilityType facilityType;

    @Column(name = "building", nullable = false, length = 100)
    private String building;

    @Column(name = "floor", length = 50)
    private String floor;

    @Column(name = "capacity", nullable = false)
    private Integer capacity;

    @Column(name = "description", length = 500)
    private String description;

    @Column(name = "equipment", length = 500)
    private String equipment;

    @Enumerated(EnumType.STRING)
    @Column(name = "status", nullable = false, length = 30)
    @Builder.Default
    private FacilityStatus status = FacilityStatus.AVAILABLE;
}
