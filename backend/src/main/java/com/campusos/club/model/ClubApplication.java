package com.campusos.club.model;

import com.campusos.common.entity.BaseEntity;
import com.campusos.user.model.User;
import jakarta.persistence.*;
import lombok.*;

@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Entity
@Table(name = "club_applications", indexes = {
        @Index(name = "idx_ca_rec_user", columnList = "recruitment_id, applicant_id", unique = true)
})
public class ClubApplication extends BaseEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "recruitment_id", nullable = false)
    private ClubRecruitment recruitment;

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "applicant_id", nullable = false)
    private User applicant;

    @Column(name = "position_applied", nullable = false, length = 60)
    private String positionApplied;

    @Column(name = "statement", columnDefinition = "TEXT")
    private String statement;

    @Enumerated(EnumType.STRING)
    @Column(name = "status", nullable = false, length = 30)
    @Builder.Default
    private ClubApplicationStatus status = ClubApplicationStatus.APPLIED;

    @Column(name = "remarks", length = 500)
    private String remarks;
}
