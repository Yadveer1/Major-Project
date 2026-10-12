package com.campusos.sla.model;

import com.campusos.common.entity.BaseEntity;
import com.campusos.common.enums.Priority;
import com.campusos.user.model.RoleType;
import jakarta.persistence.*;
import lombok.*;

@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Entity
@Table(name = "escalation_rules")
public class EscalationRule extends BaseEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Enumerated(EnumType.STRING)
    @Column(name = "priority", nullable = false, length = 20)
    private Priority priority;

    @Column(name = "level", nullable = false)
    private Integer level; // 1 = Coordinator, 2 = HOD, 3 = Admin

    @Column(name = "trigger_after_breach_hours", nullable = false)
    private Integer triggerAfterBreachHours;

    @Enumerated(EnumType.STRING)
    @Column(name = "target_role", nullable = false, length = 30)
    private RoleType targetRole;
}
