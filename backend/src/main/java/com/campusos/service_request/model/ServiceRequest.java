package com.campusos.service_request.model;

import com.campusos.common.entity.BaseEntity;
import com.campusos.common.enums.Priority;
import com.campusos.department.model.Department;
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
@Table(name = "service_requests", indexes = {
        @Index(name = "idx_req_number", columnList = "request_number", unique = true),
        @Index(name = "idx_req_requester", columnList = "requester_id"),
        @Index(name = "idx_req_type", columnList = "service_type_id"),
        @Index(name = "idx_req_status", columnList = "status"),
        @Index(name = "idx_req_dept", columnList = "assigned_department_id"),
        @Index(name = "idx_req_staff", columnList = "assigned_staff_id")
})
public class ServiceRequest extends BaseEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "request_number", nullable = false, unique = true, length = 30)
    private String requestNumber;

    @Column(name = "title", nullable = false, length = 150)
    private String title;

    @Column(name = "description", nullable = false, columnDefinition = "TEXT")
    private String description;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "requester_id", nullable = false)
    private User requester;

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "service_type_id", nullable = false)
    private ServiceType serviceType;

    @Enumerated(EnumType.STRING)
    @Column(name = "priority", nullable = false, length = 20)
    @Builder.Default
    private Priority priority = Priority.MEDIUM;

    @Enumerated(EnumType.STRING)
    @Column(name = "status", nullable = false, length = 30)
    @Builder.Default
    private ServiceRequestStatus status = ServiceRequestStatus.SUBMITTED;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "assigned_department_id")
    private Department assignedDepartment;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "assigned_staff_id")
    private User assignedStaff;

    @Column(name = "remarks", length = 500)
    private String remarks;

    @Column(name = "completed_at")
    private Instant completedAt;
}
