package com.campusos.sla.model;

import com.campusos.common.entity.BaseEntity;
import com.campusos.common.enums.Priority;
import jakarta.persistence.*;
import lombok.*;

@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Entity
@Table(name = "sla_policies", indexes = {
        @Index(name = "idx_sla_priority", columnList = "priority", unique = true)
})
public class SlaPolicy extends BaseEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Enumerated(EnumType.STRING)
    @Column(name = "priority", nullable = false, unique = true, length = 20)
    private Priority priority;

    @Column(name = "target_resolution_hours", nullable = false)
    private Integer targetResolutionHours;

    @Column(name = "warning_threshold_percent", nullable = false)
    @Builder.Default
    private Integer warningThresholdPercent = 75;
}
