package com.campusos.certificate;

import com.campusos.audit.service.AuditLogService;
import com.campusos.certificate.dto.CertificateDto;
import com.campusos.certificate.model.Certificate;
import com.campusos.certificate.model.CertificateType;
import com.campusos.certificate.repository.CertificateRepository;
import com.campusos.certificate.service.CertificateService;
import com.campusos.common.exception.DuplicateResourceException;
import com.campusos.common.exception.ResourceNotFoundException;
import com.campusos.common.sequence.SequenceGeneratorService;
import com.campusos.event.model.Event;
import com.campusos.event.repository.EventRepository;
import com.campusos.security.UserPrincipal;
import com.campusos.user.model.Role;
import com.campusos.user.model.RoleType;
import com.campusos.user.model.User;
import com.campusos.user.repository.UserRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.core.authority.SimpleGrantedAuthority;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
@DisplayName("Unit Tests - CertificateService")
class CertificateServiceTest {

    @Mock
    private CertificateRepository certificateRepository;
    @Mock
    private EventRepository eventRepository;
    @Mock
    private UserRepository userRepository;
    @Mock
    private SequenceGeneratorService sequenceGeneratorService;
    @Mock
    private AuditLogService auditLogService;

    @Mock
    private com.campusos.notification.service.NotificationService notificationService;

    @InjectMocks
    private CertificateService certificateService;

    private User student;
    private Event event;
    private UserPrincipal adminPrincipal;

    @BeforeEach
    void setUp() {
        Role studentRole = Role.builder().name(RoleType.STUDENT).build();
        student = User.builder()
                .id(10L)
                .name("Bob Student")
                .email("bob@campusos.internal")
                .role(studentRole)
                .build();

        event = Event.builder()
                .id(20L)
                .title("Hackathon 2026")
                .eventNumber("EVT-2026-000020")
                .build();

        adminPrincipal = UserPrincipal.builder()
                .id(1L)
                .publicId("usr-admin-1")
                .name("System Admin")
                .email("admin@campusos.internal")
                .role("ADMIN")
                .authorities(List.of(new SimpleGrantedAuthority("ROLE_ADMIN")))
                .build();
    }

    @Test
    @DisplayName("Should issue certificate with SHA-256 verification hash")
    void testIssueCertificate() {
        CertificateDto.IssueRequest request = new CertificateDto.IssueRequest();
        request.setStudentId(10L);
        request.setEventId(20L);
        request.setCertificateType(CertificateType.PARTICIPATION);
        request.setDescription("Participated in Hackathon");

        when(certificateRepository.existsByStudentIdAndEventIdAndCertificateType(10L, 20L, CertificateType.PARTICIPATION))
                .thenReturn(false);
        when(userRepository.findById(10L)).thenReturn(Optional.of(student));
        when(eventRepository.findById(20L)).thenReturn(Optional.of(event));
        when(sequenceGeneratorService.nextCertificateNumber()).thenReturn("CERT-2026-000001");
        when(certificateRepository.save(any(Certificate.class))).thenAnswer(i -> {
            Certificate c = i.getArgument(0);
            c.setId(99L);
            return c;
        });

        CertificateDto.Response response = certificateService.issueCertificate(request, adminPrincipal);

        assertNotNull(response);
        assertEquals("CERT-2026-000001", response.getCertificateNumber());
        assertEquals("Bob Student", response.getStudent().getName());
        assertEquals("Hackathon 2026", response.getEventTitle());
        assertNotNull(response.getVerificationHash());
        assertEquals(64, response.getVerificationHash().length());
    }

    @Test
    @DisplayName("Should prevent issuing duplicate certificate of same type to same student for same event")
    void testPreventDuplicateCertificate() {
        CertificateDto.IssueRequest request = new CertificateDto.IssueRequest();
        request.setStudentId(10L);
        request.setEventId(20L);
        request.setCertificateType(CertificateType.PARTICIPATION);

        when(certificateRepository.existsByStudentIdAndEventIdAndCertificateType(10L, 20L, CertificateType.PARTICIPATION))
                .thenReturn(true);

        assertThrows(DuplicateResourceException.class, () ->
                certificateService.issueCertificate(request, adminPrincipal));
    }

    @Test
    @DisplayName("Should verify certificate publicly by number")
    void testPublicVerification() throws Exception {
        Certificate cert = Certificate.builder()
                .id(1L)
                .certificateNumber("CERT-2026-000001")
                .student(student)
                .event(event)
                .certificateType(CertificateType.PARTICIPATION)
                .issueDate(LocalDate.now())
                .institution("CampusOS Smart University")
                .verificationHash(java.util.HexFormat.of().formatHex(java.security.MessageDigest.getInstance("SHA-256").digest(("CERT-2026-000001:" + student.getId() + ":" + event.getId() + ":" + LocalDate.now()).getBytes(java.nio.charset.StandardCharsets.UTF_8))))
                .build();

        when(certificateRepository.findByCertificateNumber("CERT-2026-000001")).thenReturn(Optional.of(cert));

        CertificateDto.PublicVerificationResponse verification = certificateService.verifyCertificate("cert-2026-000001");

        assertNotNull(verification);
        assertTrue(verification.isVerified());
        cert.setVerificationHash("altered");
        assertFalse(certificateService.verifyCertificate("CERT-2026-000001").isVerified());
        assertEquals("CERT-2026-000001", verification.getCertificateNumber());
        assertEquals("Bob Student", verification.getRecipientName());
        assertEquals("Hackathon 2026", verification.getEventTitle());
    }

    @Test
    @DisplayName("Should throw ResourceNotFoundException for non-existent certificate number")
    void testVerifyNonExistentCertificate() {
        when(certificateRepository.findByCertificateNumber("UNKNOWN-CERT")).thenReturn(Optional.empty());

        assertThrows(ResourceNotFoundException.class, () ->
                certificateService.verifyCertificate("UNKNOWN-CERT"));
    }
}
