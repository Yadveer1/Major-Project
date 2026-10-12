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
@Table(name = "student_profiles", indexes = {
        @Index(name = "idx_student_roll", columnList = "roll_number", unique = true),
        @Index(name = "idx_student_user", columnList = "user_id", unique = true)
})
public class StudentProfile extends BaseEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @OneToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", nullable = false, unique = true)
    private User user;

    @Column(name = "roll_number", nullable = false, unique = true, length = 30)
    private String rollNumber;

    @Column(name = "registration_number", length = 50)
    private String registrationNumber;

    @Column(name = "batch", length = 20)
    private String batch;

    @Column(name = "semester")
    private Integer semester;

    @Column(name = "section", length = 10)
    private String section;

    @Column(name = "cgpa")
    private Double cgpa;
}
