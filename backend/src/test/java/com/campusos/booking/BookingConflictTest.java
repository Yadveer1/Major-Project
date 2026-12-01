package com.campusos.booking;

import com.campusos.audit.service.AuditLogService;
import com.campusos.booking.dto.BookingDto;
import com.campusos.booking.model.BookingStatus;
import com.campusos.booking.model.FacilityBooking;
import com.campusos.booking.repository.FacilityBookingRepository;
import com.campusos.booking.service.BookingService;
import com.campusos.common.exception.BadRequestException;
import com.campusos.common.exception.BookingConflictException;
import com.campusos.facility.model.Facility;
import com.campusos.facility.model.FacilityStatus;
import com.campusos.facility.repository.FacilityRepository;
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
import java.time.LocalTime;
import java.util.Collections;
import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
@DisplayName("Unit Tests - Booking Conflict & Availability")
class BookingConflictTest {

    @Mock
    private FacilityBookingRepository bookingRepository;
    @Mock
    private FacilityRepository facilityRepository;
    @Mock
    private UserRepository userRepository;
    @Mock
    private AuditLogService auditLogService;

    @Mock
    private com.campusos.notification.service.NotificationService notificationService;

    @InjectMocks
    private BookingService bookingService;

    private Facility auditorium;
    private User student;
    private UserPrincipal userPrincipal;

    @BeforeEach
    void setUp() {
        Role studentRole = Role.builder().name(RoleType.STUDENT).build();
        auditorium = Facility.builder()
                .id(1L)
                .name("Main Auditorium")
                .status(FacilityStatus.AVAILABLE)
                .capacity(500)
                .build();

        student = User.builder()
                .id(10L)
                .name("John Doe")
                .email("john@campusos.internal")
                .role(studentRole)
                .build();

        userPrincipal = UserPrincipal.builder()
                .id(10L)
                .publicId("usr-student-10")
                .name("John Doe")
                .email("john@campusos.internal")
                .role("STUDENT")
                .authorities(List.of(new SimpleGrantedAuthority("ROLE_STUDENT")))
                .build();
    }

    @Test
    @DisplayName("Should detect conflict when requested slot overlaps with an approved booking")
    void testDetectConflictingBooking() {
        LocalDate date = LocalDate.now().plusDays(2);
        LocalTime requestedStart = LocalTime.of(10, 0);
        LocalTime requestedEnd = LocalTime.of(12, 0);

        FacilityBooking existingBooking = FacilityBooking.builder()
                .id(99L)
                .facility(auditorium)
                .bookingDate(date)
                .startTime(LocalTime.of(11, 0))
                .endTime(LocalTime.of(13, 0))
                .status(BookingStatus.APPROVED)
                .build();

        when(facilityRepository.findByIdForUpdate(1L)).thenReturn(Optional.of(auditorium));
        when(userRepository.findById(10L)).thenReturn(Optional.of(student));
        when(bookingRepository.findOverlappingBookings(eq(1L), eq(date), eq(requestedStart), eq(requestedEnd), anyList(), isNull()))
                .thenReturn(List.of(existingBooking));

        BookingDto.CreateRequest request = new BookingDto.CreateRequest();
        request.setFacilityId(1L);
        request.setBookingDate(date);
        request.setStartTime(requestedStart);
        request.setEndTime(requestedEnd);
        request.setPurpose("Annual Meet");

        assertThrows(BookingConflictException.class, () ->
                bookingService.createBooking(request, userPrincipal));
    }

    @Test
    @DisplayName("Should reject booking when startTime is after or equal to endTime")
    void testInvalidTimeWindow() {
        BookingDto.CreateRequest request = new BookingDto.CreateRequest();
        request.setFacilityId(1L);
        request.setBookingDate(LocalDate.now().plusDays(1));
        request.setStartTime(LocalTime.of(15, 0));
        request.setEndTime(LocalTime.of(14, 0)); // end before start
        request.setPurpose("Invalid Slot");

        assertThrows(BadRequestException.class, () ->
                bookingService.createBooking(request, userPrincipal));
    }

    @Test
    @DisplayName("Should create booking when no conflict exists")
    void testCreateBookingSuccess() {
        LocalDate date = LocalDate.now().plusDays(3);
        LocalTime start = LocalTime.of(9, 0);
        LocalTime end = LocalTime.of(11, 0);

        when(facilityRepository.findByIdForUpdate(1L)).thenReturn(Optional.of(auditorium));
        when(userRepository.findById(10L)).thenReturn(Optional.of(student));
        when(bookingRepository.findOverlappingBookings(eq(1L), eq(date), eq(start), eq(end), anyList(), isNull()))
                .thenReturn(Collections.emptyList());
        when(bookingRepository.save(any(FacilityBooking.class))).thenAnswer(i -> {
            FacilityBooking b = i.getArgument(0);
            b.setId(101L);
            return b;
        });

        BookingDto.CreateRequest request = new BookingDto.CreateRequest();
        request.setFacilityId(1L);
        request.setBookingDate(date);
        request.setStartTime(start);
        request.setEndTime(end);
        request.setPurpose("Workshop");

        BookingDto.Response response = bookingService.createBooking(request, userPrincipal);

        assertNotNull(response);
        assertEquals(BookingStatus.PENDING, response.getStatus());
        assertEquals("Main Auditorium", response.getFacility().getName());
    }
}
