package com.campusos.certificate.service;

import com.campusos.audit.service.AuditLogService;
import com.campusos.certificate.dto.CertificateDto;
import com.campusos.certificate.model.Certificate;
import com.campusos.certificate.repository.CertificateRepository;
import com.campusos.common.exception.DuplicateResourceException;
import com.campusos.common.exception.ResourceNotFoundException;
import com.campusos.common.sequence.SequenceGeneratorService;
import com.campusos.event.model.Event;
import com.campusos.event.repository.EventRepository;
import com.campusos.security.UserPrincipal;
import com.campusos.user.model.User;
import com.campusos.user.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.time.LocalDate;
import java.util.HexFormat;

@Slf4j
@Service
@RequiredArgsConstructor
public class CertificateService {

    private final CertificateRepository certificateRepository;
    private final EventRepository eventRepository;
    private final UserRepository userRepository;
    private final SequenceGeneratorService sequenceGeneratorService;
    private final AuditLogService auditLogService;
    private final com.campusos.notification.service.NotificationService notificationService;

    @Transactional
    public CertificateDto.Response issueCertificate(CertificateDto.IssueRequest request, UserPrincipal currentUser) {
        if (certificateRepository.existsByStudentIdAndEventIdAndCertificateType(
                request.getStudentId(), request.getEventId(), request.getCertificateType())) {
            throw new DuplicateResourceException(String.format(
                    "A certificate of type %s has already been issued to student %d for event %d",
                    request.getCertificateType(), request.getStudentId(), request.getEventId()));
        }

        User student = userRepository.findById(request.getStudentId())
                .orElseThrow(() -> new ResourceNotFoundException("User", "id", request.getStudentId()));

        Event event = eventRepository.findById(request.getEventId())
                .orElseThrow(() -> new ResourceNotFoundException("Event", "id", request.getEventId()));

        String certificateNumber = sequenceGeneratorService.nextCertificateNumber();
        LocalDate today = LocalDate.now();

        String rawSignature = certificateNumber + ":" + student.getId() + ":" + event.getId() + ":" + today;
        String verificationHash = computeSha256(rawSignature);

        Certificate cert = Certificate.builder()
                .certificateNumber(certificateNumber)
                .student(student)
                .event(event)
                .certificateType(request.getCertificateType())
                .issueDate(today)
                .institution("CampusOS Smart University")
                .verificationHash(verificationHash)
                .description(request.getDescription())
                .build();

        Certificate saved = certificateRepository.save(cert);
        notificationService.sendNotification(student, com.campusos.notification.model.NotificationType.CERTIFICATE_AVAILABLE,
                "Certificate available", "Your certificate " + certificateNumber + " is available.", "CERTIFICATE", saved.getId().toString());
        auditLogService.recordAction(currentUser.getEmail(), "ISSUE_CERTIFICATE", "CERTIFICATE",
                saved.getId().toString(), null, "Issued " + certificateNumber + " to " + student.getName(), null);

        log.info("Issued certificate {} to student {}", certificateNumber, student.getEmail());
        return CertificateDto.Response.fromEntity(saved);
    }

    @Transactional(readOnly = true)
    public CertificateDto.PublicVerificationResponse verifyCertificate(String certificateNumber) {
        Certificate cert = certificateRepository.findByCertificateNumber(certificateNumber.trim().toUpperCase())
                .orElseThrow(() -> new ResourceNotFoundException("Certificate not found with number: " + certificateNumber));

        String rawSignature = cert.getCertificateNumber() + ":" + cert.getStudent().getId() + ":" + cert.getEvent().getId() + ":" + cert.getIssueDate();
        String expected = computeSha256(rawSignature);
        boolean verified = cert.getVerificationHash() != null && MessageDigest.isEqual(
                expected.getBytes(StandardCharsets.UTF_8), cert.getVerificationHash().getBytes(StandardCharsets.UTF_8));
        CertificateDto.PublicVerificationResponse response = CertificateDto.PublicVerificationResponse.fromEntity(cert);
        response.setVerified(verified);
        response.setStatus(verified ? "VALID_AUTHENTIC_CREDENTIAL" : "INVALID_CREDENTIAL");
        return response;
    }

    @Transactional(readOnly = true)
    public Page<CertificateDto.Response> getMyCertificates(UserPrincipal currentUser, Pageable pageable) {
        return certificateRepository.findAllByStudentId(currentUser.getId(), pageable)
                .map(CertificateDto.Response::fromEntity);
    }

    @Transactional(readOnly = true)
    public Page<CertificateDto.Response> getEventCertificates(Long eventId, Pageable pageable) {
        return certificateRepository.findAllByEventId(eventId, pageable)
                .map(CertificateDto.Response::fromEntity);
    }

    private String computeSha256(String data) {
        try {
            MessageDigest digest = MessageDigest.getInstance("SHA-256");
            byte[] hash = digest.digest(data.getBytes(StandardCharsets.UTF_8));
            return HexFormat.of().formatHex(hash);
        } catch (NoSuchAlgorithmException e) {
            throw new RuntimeException("SHA-256 algorithm not available", e);
        }
    }
}
