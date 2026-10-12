package com.campusos.club.model;

import com.campusos.common.entity.BaseEntity;
import com.campusos.user.model.User;
import jakarta.persistence.*;
import lombok.*;

import java.time.LocalDate;

@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Entity
@Table(name = "club_members", indexes = {
        @Index(name = "idx_cm_club_user", columnList = "club_id, user_id", unique = true)
})
public class ClubMember extends BaseEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "club_id", nullable = false)
    private Club club;

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    @Column(name = "position", nullable = false, length = 60)
    private String position;

    @Enumerated(EnumType.STRING)
    @Column(name = "role_in_club", nullable = false, length = 30)
    @Builder.Default
    private ClubMemberRole roleInClub = ClubMemberRole.MEMBER;

    @Column(name = "joined_date", nullable = false)
    @Builder.Default
    private LocalDate joinedDate = LocalDate.now();

    @Column(name = "active", nullable = false)
    @Builder.Default
    private boolean active = true;
}
