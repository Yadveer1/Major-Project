package com.campusos.event.model;

import com.campusos.club.model.Club;
import com.campusos.common.entity.BaseEntity;
import com.campusos.department.model.Department;
import com.campusos.facility.model.Facility;
import com.campusos.user.model.User;
import jakarta.persistence.*;
import lombok.*;

import java.time.Instant;
import java.time.LocalDate;
import java.time.LocalTime;

@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Entity
@Table(name = "events", indexes = {
        @Index(name = "idx_evt_number", columnList = "event_number", unique = true),
        @Index(name = "idx_evt_date", columnList = "event_date"),
        @Index(name = "idx_evt_status", columnList = "status"),
        @Index(name = "idx_evt_club", columnList = "club_id"),
        @Index(name = "idx_evt_dept", columnList = "department_id")
})
public class Event extends BaseEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "event_number", nullable = false, unique = true, length = 30)
    private String eventNumber;

    @Column(name = "title", nullable = false, length = 150)
    private String title;

    @Column(name = "description", nullable = false, columnDefinition = "TEXT")
    private String description;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "organizer_id", nullable = false)
    private User organizer;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "club_id")
    private Club club;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "department_id")
    private Department department;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "venue_facility_id")
    private Facility venueFacility;

    @Column(name = "venue_name", length = 150)
    private String venueName;

    @Column(name = "event_date", nullable = false)
    private LocalDate eventDate;

    @Column(name = "start_time", nullable = false)
    private LocalTime startTime;

    @Column(name = "end_time", nullable = false)
    private LocalTime endTime;

    @Column(name = "capacity", nullable = false)
    private Integer capacity;

    @Column(name = "registered_count", nullable = false)
    @Builder.Default
    private Integer registeredCount = 0;

    @Column(name = "registration_deadline", nullable = false)
    private Instant registrationDeadline;

    @Enumerated(EnumType.STRING)
    @Column(name = "event_type", nullable = false, length = 30)
    @Builder.Default
    private EventType eventType = EventType.WORKSHOP;

    @Column(name = "rules", columnDefinition = "TEXT")
    private String rules;

    @Enumerated(EnumType.STRING)
    @Column(name = "status", nullable = false, length = 30)
    @Builder.Default
    private EventStatus status = EventStatus.DRAFT;
}
