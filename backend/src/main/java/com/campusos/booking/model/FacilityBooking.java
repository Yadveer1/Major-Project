package com.campusos.booking.model;

import com.campusos.common.entity.BaseEntity;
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
@Table(name = "facility_bookings", indexes = {
        @Index(name = "idx_fb_facility", columnList = "facility_id"),
        @Index(name = "idx_fb_requester", columnList = "requester_id"),
        @Index(name = "idx_fb_date", columnList = "booking_date"),
        @Index(name = "idx_fb_status", columnList = "status"),
        @Index(name = "idx_fb_overlap", columnList = "facility_id, booking_date, start_time, end_time")
})
public class FacilityBooking extends BaseEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "facility_id", nullable = false)
    private Facility facility;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "requester_id", nullable = false)
    private User requester;

    @Column(name = "purpose", nullable = false, length = 255)
    private String purpose;

    @Column(name = "booking_date", nullable = false)
    private LocalDate bookingDate;

    @Column(name = "start_time", nullable = false)
    private LocalTime startTime;

    @Column(name = "end_time", nullable = false)
    private LocalTime endTime;

    @Enumerated(EnumType.STRING)
    @Column(name = "status", nullable = false, length = 30)
    @Builder.Default
    private BookingStatus status = BookingStatus.PENDING;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "approved_by_id")
    private User approvedBy;

    @Column(name = "approved_at")
    private Instant approvedAt;

    @Column(name = "rejection_reason", length = 500)
    private String rejectionReason;
}
