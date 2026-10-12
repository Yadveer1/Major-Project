package com.campusos.club.model;

import com.campusos.common.entity.BaseEntity;
import com.campusos.department.model.Department;
import com.campusos.user.model.User;
import jakarta.persistence.*;
import lombok.*;

@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Entity
@Table(name = "clubs", indexes = {
        @Index(name = "idx_club_code", columnList = "code", unique = true)
})
public class Club extends BaseEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "name", nullable = false, length = 100)
    private String name;

    @Column(name = "code", nullable = false, unique = true, length = 30)
    private String code;

    @Column(name = "description", columnDefinition = "TEXT")
    private String description;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "department_id")
    private Department department;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "faculty_coordinator_id")
    private User facultyCoordinator;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "student_coordinator_id")
    private User studentCoordinator;

    @Column(name = "logo", length = 255)
    private String logo;

    @Column(name = "active", nullable = false)
    @Builder.Default
    private boolean active = true;
}
