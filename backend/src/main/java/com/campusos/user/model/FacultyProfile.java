package com.campusos.user.model;

import com.campusos.common.entity.BaseEntity;
import jakarta.persistence.*;
import lombok.*;

@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Entity
@Table(name = "faculty_profiles", indexes = {
        @Index(name = "idx_faculty_emp_id", columnList = "employee_id", unique = true),
        @Index(name = "idx_faculty_user", columnList = "user_id", unique = true)
})
public class FacultyProfile extends BaseEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @OneToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", nullable = false, unique = true)
    private User user;

    @Column(name = "employee_id", nullable = false, unique = true, length = 30)
    private String employeeId;

    @Column(name = "designation", nullable = false, length = 100)
    private String designation;

    @Column(name = "qualification", length = 100)
    private String qualification;

    @Column(name = "specialization", length = 150)
    private String specialization;
}
