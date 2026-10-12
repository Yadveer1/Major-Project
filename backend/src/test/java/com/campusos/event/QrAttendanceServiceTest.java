package com.campusos.event;

import com.campusos.common.exception.BadRequestException;
import com.campusos.common.exception.DuplicateResourceException;
import com.campusos.event.model.*;
import com.campusos.event.repository.EventAttendanceRepository;
import com.campusos.event.repository.EventRegistrationRepository;
import com.campusos.event.repository.EventRepository;
import com.campusos.event.service.QrAttendanceService;
import com.campusos.user.model.User;
import com.campusos.user.repository.UserRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.test.util.ReflectionTestUtils;

import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
@DisplayName("Unit Tests - QrAttendanceService")
class QrAttendanceServiceTest {

    @Mock
    private EventRepository eventRepository;
    @Mock
    private EventRegistrationRepository registrationRepository;
    @Mock
    private EventAttendanceRepository attendanceRepository;
    @Mock
    private UserRepository userRepository;

    @InjectMocks
    private QrAttendanceService qrAttendanceService;

    private final String secret = "404E635266556A586E3272357538782F413F4428472B4B6250645367566B5970";
    private Event event;
    private User student;
    private User staff;

    @BeforeEach
    void setUp() {
        ReflectionTestUtils.setField(qrAttendanceService, "jwtSecret", secret);
        qrAttendanceService.init();

        event = Event.builder()
                .id(1L)
                .eventNumber("EVT-2026-000001")
                .title("Tech Symposium")
                .capacity(100)
                .build();

        student = User.builder()
                .id(50L)
                .email("student@campusos.internal")
                .name("Alice")
                .build();

        staff = User.builder()
                .id(10L)
                .email("staff@campusos.internal")
                .name("Bob Staff")
                .build();
    }

    @Test
    @DisplayName("Should generate valid signed QR payload and record attendance successfully")
    void testGenerateAndRecordAttendance() {
        when(eventRepository.findById(1L)).thenReturn(Optional.of(event));
        when(userRepository.findById(50L)).thenReturn(Optional.of(student));
        when(userRepository.findById(10L)).thenReturn(Optional.of(staff));
        when(registrationRepository.existsByEventIdAndStudentIdAndStatus(1L, 50L, RegistrationStatus.REGISTERED))
                .thenReturn(true);
        when(attendanceRepository.existsByEventIdAndStudentId(1L, 50L)).thenReturn(false);
        when(attendanceRepository.save(any(EventAttendance.class))).thenAnswer(i -> i.getArgument(0));

        // 1. Generate QR token
        String qrToken = qrAttendanceService.generateAttendanceQrPayload(1L);
        assertNotNull(qrToken);
        assertFalse(qrToken.isBlank());

        // 2. Scan and record attendance
        EventAttendance attendance = qrAttendanceService.verifyAndRecordAttendance(1L, qrToken, 50L, 10L);
        assertNotNull(attendance);
        assertEquals(AttendanceStatus.PRESENT, attendance.getStatus());
        assertEquals(student, attendance.getStudent());
        assertEquals(staff, attendance.getVerifiedBy());
    }

    @Test
    @DisplayName("Should reject tampered or corrupted QR token")
    void testRejectCorruptedToken() {
        when(eventRepository.findById(1L)).thenReturn(Optional.of(event));

        assertThrows(BadRequestException.class, () ->
                qrAttendanceService.verifyAndRecordAttendance(1L, "corrupted.token.payload", 50L, 10L));
    }

    @Test
    @DisplayName("Should prevent duplicate attendance recording")
    void testPreventDuplicateAttendance() {
        when(eventRepository.findById(1L)).thenReturn(Optional.of(event));
        when(userRepository.findById(50L)).thenReturn(Optional.of(student));
        when(registrationRepository.existsByEventIdAndStudentIdAndStatus(1L, 50L, RegistrationStatus.REGISTERED))
                .thenReturn(true);
        when(attendanceRepository.existsByEventIdAndStudentId(1L, 50L)).thenReturn(true);

        String qrToken = qrAttendanceService.generateAttendanceQrPayload(1L);

        assertThrows(DuplicateResourceException.class, () ->
                qrAttendanceService.verifyAndRecordAttendance(1L, qrToken, 50L, 10L));
    }
}
