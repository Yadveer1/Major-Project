package com.campusos.service_request.model;

import com.campusos.common.entity.BaseEntity;
import com.campusos.department.model.Department;
import jakarta.persistence.*;
import lombok.*;

@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Entity
@Table(name = "service_types", indexes = {
        @Index(name = "idx_st_code", columnList = "code", unique = true)
})
public class ServiceType extends BaseEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "code", nullable = false, unique = true, length = 50)
    private String code;

    @Column(name = "name", nullable = false, length = 100)
    private String name;

    @Column(name = "description", length = 500)
    private String description;

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "target_department_id")
    private Department targetDepartment;

    @Column(name = "estimated_days")
    @Builder.Default
    private Integer estimatedDays = 3;

    @Column(name = "requires_approval", nullable = false)
    @Builder.Default
    private boolean requiresApproval = true;

    @Column(name = "active", nullable = false)
    @Builder.Default
    private boolean active = true;
}
