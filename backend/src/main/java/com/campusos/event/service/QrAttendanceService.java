package com.campusos.event.service;

import com.campusos.common.exception.BadRequestException;
import com.campusos.common.exception.DuplicateResourceException;
import com.campusos.common.exception.ResourceNotFoundException;
import com.campusos.event.model.AttendanceStatus;
import com.campusos.event.model.Event;
import com.campusos.event.model.EventAttendance;
import com.campusos.event.model.RegistrationStatus;
import com.campusos.event.repository.EventAttendanceRepository;
import com.campusos.event.repository.EventRegistrationRepository;
import com.campusos.event.repository.EventRepository;
import com.campusos.user.model.User;
import com.campusos.user.repository.UserRepository;
import io.jsonwebtoken.Claims;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.security.Keys;
import jakarta.annotation.PostConstruct;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import javax.crypto.SecretKey;
import java.nio.charset.StandardCharsets;
import java.time.Instant;
import java.util.Date;
import java.util.UUID;

@Slf4j
@Service
@RequiredArgsConstructor
public class QrAttendanceService {

    private final EventRepository eventRepository;
    private final EventRegistrationRepository registrationRepository;
    private final EventAttendanceRepository attendanceRepository;
    private final UserRepository userRepository;

    @Value("${app.jwt.secret}")
    private String jwtSecret;

    private SecretKey secretKey;

    @PostConstruct
    public void init() {
        this.secretKey = Keys.hmacShaKeyFor(jwtSecret.getBytes(StandardCharsets.UTF_8));
    }

    /**
     * Generates a tamper-proof cryptographically signed QR token for the event
     */
    public String generateAttendanceQrPayload(Long eventId) {
        Event event = eventRepository.findById(eventId)
                .orElseThrow(() -> new ResourceNotFoundException("Event", "id", eventId));

        Instant now = Instant.now();
        Instant expiry = now.plusSeconds(1800); // 30 minutes validity

        return Jwts.builder()
                .subject(event.getId().toString())
                .claim("purpose", "EVENT_ATTENDANCE")
                .claim("eventNumber", event.getEventNumber())
                .claim("nonce", UUID.randomUUID().toString())
                .issuedAt(Date.from(now))
                .expiration(Date.from(expiry))
                .signWith(secretKey)
                .compact();
    }

    /**
     * Validates scanner QR payload and records attendance safely
     */
    @Transactional
    public EventAttendance verifyAndRecordAttendance(Long eventId, String qrToken, Long studentId, Long scannerStaffId) {
        Event event = eventRepository.findById(eventId)
                .orElseThrow(() -> new ResourceNotFoundException("Event", "id", eventId));

        // 1. Cryptographically validate QR token
        try {
            Claims claims = Jwts.parser()
                    .verifyWith(secretKey)
                    .build()
                    .parseSignedClaims(qrToken)
                    .getPayload();

            Long tokenEventId = Long.parseLong(claims.getSubject());
            if (!eventId.equals(tokenEventId)) {
                throw new BadRequestException("QR token does not match the target event");
            }
        } catch (Exception ex) {
            throw new BadRequestException("Invalid or expired attendance QR token: " + ex.getMessage());
        }

        User student = userRepository.findById(studentId)
                .orElseThrow(() -> new ResourceNotFoundException("User", "id", studentId));

        User scannerStaff = (scannerStaffId != null)
                ? userRepository.findById(scannerStaffId).orElse(null)
                : null;

        // 2. Validate Student is registered for this event
        if (!registrationRepository.existsByEventIdAndStudentIdAndStatus(eventId, studentId, RegistrationStatus.REGISTERED)) {
            throw new BadRequestException(String.format("Student '%s' is not registered for event '%s'",
                    student.getName(), event.getTitle()));
        }

        // 3. Strict duplicate scan prevention
        if (attendanceRepository.existsByEventIdAndStudentId(eventId, studentId)) {
            throw new DuplicateResourceException(String.format(
                    "Attendance has already been recorded for student '%s' in event '%s'",
                    student.getName(), event.getTitle()));
        }

        // 4. Record attendance
        EventAttendance attendance = EventAttendance.builder()
                .event(event)
                .student(student)
                .attendanceTime(Instant.now())
                .status(AttendanceStatus.PRESENT)
                .verificationToken(qrToken.substring(0, Math.min(qrToken.length(), 120)))
                .verifiedBy(scannerStaff)
                .build();

        EventAttendance saved = attendanceRepository.save(attendance);
        log.info("Attendance recorded for student {} in event {}", student.getEmail(), event.getEventNumber());
        return saved;
    }
}
