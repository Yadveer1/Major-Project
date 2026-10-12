package com.campusos.complaint.model;

import com.campusos.common.entity.BaseEntity;
import com.campusos.common.enums.Priority;
import com.campusos.department.model.Department;
import com.campusos.sla.model.SlaStatus;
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
@Table(name = "complaints", indexes = {
        @Index(name = "idx_cmp_number", columnList = "complaint_number", unique = true),
        @Index(name = "idx_cmp_reporter", columnList = "reporter_id"),
        @Index(name = "idx_cmp_category", columnList = "category_id"),
        @Index(name = "idx_cmp_status", columnList = "status"),
        @Index(name = "idx_cmp_priority", columnList = "priority"),
        @Index(name = "idx_cmp_dept", columnList = "assigned_department_id"),
        @Index(name = "idx_cmp_staff", columnList = "assigned_staff_id"),
        @Index(name = "idx_cmp_sla_status", columnList = "sla_status"),
        @Index(name = "idx_cmp_due_at", columnList = "due_at")
})
public class Complaint extends BaseEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "complaint_number", nullable = false, unique = true, length = 30)
    private String complaintNumber;

    @Column(name = "title", nullable = false, length = 150)
    private String title;

    @Column(name = "description", nullable = false, columnDefinition = "TEXT")
    private String description;

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "category_id", nullable = false)
    private ComplaintCategory category;

    @Column(name = "location", nullable = false, length = 150)
    private String location;

    @Enumerated(EnumType.STRING)
    @Column(name = "priority", nullable = false, length = 20)
    @Builder.Default
    private Priority priority = Priority.MEDIUM;

    @Enumerated(EnumType.STRING)
    @Column(name = "status", nullable = false, length = 30)
    @Builder.Default
    private ComplaintStatus status = ComplaintStatus.SUBMITTED;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "reporter_id", nullable = false)
    private User reporter;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "assigned_department_id")
    private Department assignedDepartment;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "assigned_staff_id")
    private User assignedStaff;

    @Column(name = "due_at")
    private Instant dueAt;

    @Column(name = "resolved_at")
    private Instant resolvedAt;

    @Enumerated(EnumType.STRING)
    @Column(name = "sla_status", nullable = false, length = 20)
    @Builder.Default
    private SlaStatus slaStatus = SlaStatus.WITHIN_SLA;

    @Column(name = "resolution_note", columnDefinition = "TEXT")
    private String resolutionNote;

    @Column(name = "reopen_reason", length = 500)
    private String reopenReason;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "duplicate_of_id")
    private Complaint duplicateOf;
}
