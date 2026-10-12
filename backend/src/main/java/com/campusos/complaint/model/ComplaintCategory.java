package com.campusos.complaint.model;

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
@Table(name = "complaint_categories", indexes = {
        @Index(name = "idx_cc_code", columnList = "code", unique = true)
})
public class ComplaintCategory extends BaseEntity {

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
    @JoinColumn(name = "default_department_id")
    private Department defaultDepartment;

    @Column(name = "active", nullable = false)
    @Builder.Default
    private boolean active = true;
}
