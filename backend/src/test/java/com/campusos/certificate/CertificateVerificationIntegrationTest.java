package com.campusos.certificate;

import com.campusos.certificate.model.Certificate;
import com.campusos.certificate.model.CertificateType;
import com.campusos.certificate.repository.CertificateRepository;
import com.campusos.event.model.Event;
import com.campusos.event.repository.EventRepository;
import com.campusos.user.model.Role;
import com.campusos.user.model.RoleType;
import com.campusos.user.model.User;
import com.campusos.user.model.UserStatus;
import com.campusos.user.repository.RoleRepository;
import com.campusos.user.repository.UserRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;

import java.time.LocalDate;
import java.util.UUID;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
@DisplayName("Integration Tests - Public Certificate Verification")
class CertificateVerificationIntegrationTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private CertificateRepository certificateRepository;

    @Autowired
    private EventRepository eventRepository;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private RoleRepository roleRepository;

    private String validCertificateNumber;

    @BeforeEach
    void setUp() throws Exception {
        certificateRepository.deleteAll();
        Role studentRole = roleRepository.findByName(RoleType.STUDENT).orElseGet(() ->
                roleRepository.save(Role.builder().name(RoleType.STUDENT).build()));

        User student = userRepository.save(User.builder()
                .publicId(UUID.randomUUID().toString())
                .name("Jane Public Student")
                .email("jane.public." + System.currentTimeMillis() + "@campusos.internal")
                .passwordHash("hashed_password")
                .role(studentRole)
                .status(UserStatus.ACTIVE)
                .build());

        Event event = eventRepository.save(Event.builder()
                .eventNumber("EVT-2026-TEST" + System.currentTimeMillis())
                .title("Annual Hackathon 2026")
                .description("National collegiate hackathon event")
                .organizer(student)
                .eventDate(LocalDate.now().plusDays(10))
                .startTime(java.time.LocalTime.of(9, 0))
                .endTime(java.time.LocalTime.of(17, 0))
                .capacity(200)
                .registeredCount(0)
                .registrationDeadline(java.time.Instant.now().plusSeconds(86400 * 5))
                .status(com.campusos.event.model.EventStatus.PUBLISHED)
                .build());

        validCertificateNumber = "CERT-2026-TEST001";

        certificateRepository.save(Certificate.builder()
                .certificateNumber(validCertificateNumber)
                .student(student)
                .event(event)
                .certificateType(CertificateType.WINNER)
                .issueDate(LocalDate.now())
                .institution("CampusOS Smart University")
                .verificationHash(java.util.HexFormat.of().formatHex(java.security.MessageDigest.getInstance("SHA-256").digest((validCertificateNumber + ":" + student.getId() + ":" + event.getId() + ":" + LocalDate.now()).getBytes(java.nio.charset.StandardCharsets.UTF_8))))
                .description("Award for First Place")
                .build());
    }

    @Test
    @DisplayName("Public verification of valid certificate without Authorization header returns 200 OK")
    void testPublicVerificationSuccess() throws Exception {
        mockMvc.perform(get("/api/v1/certificates/verify/" + validCertificateNumber)
                        .contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.data.certificateNumber").value(validCertificateNumber))
                .andExpect(jsonPath("$.data.recipientName").value("Jane Public Student"))
                .andExpect(jsonPath("$.data.eventTitle").value("Annual Hackathon 2026"))
                .andExpect(jsonPath("$.data.verified").value(true))
                .andExpect(jsonPath("$.data.status").value("VALID_AUTHENTIC_CREDENTIAL"));
    }

    @Test
    @DisplayName("Public verification of unknown certificate returns 404 Not Found")
    void testPublicVerificationNotFound() throws Exception {
        mockMvc.perform(get("/api/v1/certificates/verify/CERT-DOES-NOT-EXIST")
                        .contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.success").value(false));
    }
}
