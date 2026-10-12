package com.campusos.sla.model;

import com.campusos.user.model.RoleType;
import com.campusos.user.model.User;
import jakarta.persistence.*;
import lombok.*;

import java.time.Instant;

@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Entity
@Table(name = "escalations", indexes = {
        @Index(name = "idx_esc_complaint", columnList = "complaint_id"),
        @Index(name = "idx_esc_level", columnList = "complaint_id, level", unique = true)
})
public class Escalation {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "complaint_id", nullable = false)
    private Long complaintId;

    @Column(name = "level", nullable = false)
    private Integer level;

    @Enumerated(EnumType.STRING)
    @Column(name = "escalated_to_role", nullable = false, length = 30)
    private RoleType escalatedToRole;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "escalated_to_user_id")
    private User escalatedToUser;

    @Column(name = "reason", length = 500)
    private String reason;

    @Column(name = "escalated_at", nullable = false, updatable = false)
    @Builder.Default
    private Instant escalatedAt = Instant.now();
}
