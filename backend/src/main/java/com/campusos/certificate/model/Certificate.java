package com.campusos.certificate.model;

import com.campusos.common.entity.BaseEntity;
import com.campusos.event.model.Event;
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
@Table(name = "certificates", indexes = {
        @Index(name = "idx_cert_number", columnList = "certificate_number", unique = true),
        @Index(name = "idx_cert_student", columnList = "student_id"),
        @Index(name = "idx_cert_event", columnList = "event_id")
})
public class Certificate extends BaseEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "certificate_number", nullable = false, unique = true, length = 40)
    private String certificateNumber;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "student_id", nullable = false)
    private User student;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "event_id", nullable = false)
    private Event event;

    @Enumerated(EnumType.STRING)
    @Column(name = "certificate_type", nullable = false, length = 30)
    private CertificateType certificateType;

    @Column(name = "issue_date", nullable = false)
    private LocalDate issueDate;

    @Column(name = "institution", nullable = false, length = 150)
    @Builder.Default
    private String institution = "CampusOS Smart University";

    @Column(name = "verification_hash", nullable = false, length = 128)
    private String verificationHash;

    @Column(name = "description", length = 500)
    private String description;
}
