package com.campusos.booking;

import com.campusos.booking.dto.BookingDto;
import com.campusos.facility.model.Facility;
import com.campusos.facility.model.FacilityStatus;
import com.campusos.facility.model.FacilityType;
import com.campusos.facility.repository.FacilityRepository;
import com.campusos.security.JwtTokenProvider;
import com.campusos.security.UserPrincipal;
import com.campusos.user.model.Role;
import com.campusos.user.model.RoleType;
import com.campusos.user.model.User;
import com.campusos.user.model.UserStatus;
import com.campusos.user.repository.RoleRepository;
import com.campusos.user.repository.UserRepository;
import com.fasterxml.jackson.databind.ObjectMapper;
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
import java.time.LocalTime;
import java.util.UUID;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
@DisplayName("Integration Tests - Facility Booking Overlap Conflict")
class FacilityBookingIntegrationTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @Autowired
    private FacilityRepository facilityRepository;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private RoleRepository roleRepository;

    @Autowired
    private JwtTokenProvider jwtTokenProvider;

    private Long facilityId;
    private String studentToken;

    @BeforeEach
    void setUp() {
        Role studentRole = roleRepository.findByName(RoleType.STUDENT).orElseGet(() ->
                roleRepository.save(Role.builder().name(RoleType.STUDENT).build()));

        User student = userRepository.save(User.builder()
                .publicId(UUID.randomUUID().toString())
                .name("Booking Student")
                .email("booking.student." + System.currentTimeMillis() + "@campusos.internal")
                .passwordHash("pass")
                .role(studentRole)
                .status(UserStatus.ACTIVE)
                .build());

        studentToken = jwtTokenProvider.generateAccessToken(UserPrincipal.create(student));

        Facility facility = facilityRepository.save(Facility.builder()
                .name("Conference Hall A")
                .facilityType(FacilityType.CONFERENCE_ROOM)
                .building("Admin Block")
                .floor("3rd Floor")
                .capacity(120)
                .status(FacilityStatus.AVAILABLE)
                .build());

        facilityId = facility.getId();
    }

    @Test
    @DisplayName("Should create booking and reject subsequent overlapping booking with 409 Conflict")
    void testBookingConflictRejection() throws Exception {
        LocalDate bookingDate = LocalDate.now().plusDays(5);

        // 1. First booking: 10:00 to 12:00
        BookingDto.CreateRequest firstBooking = BookingDto.CreateRequest.builder()
                .facilityId(facilityId)
                .bookingDate(bookingDate)
                .startTime(LocalTime.of(10, 0))
                .endTime(LocalTime.of(12, 0))
                .purpose("Technical Seminar")
                .build();

        mockMvc.perform(post("/api/v1/bookings")
                        .header("Authorization", "Bearer " + studentToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(firstBooking)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.data.facility.id").value(facilityId));

        // 2. Overlapping booking: 11:00 to 13:00 -> Expect 409 Conflict
        BookingDto.CreateRequest overlappingBooking = BookingDto.CreateRequest.builder()
                .facilityId(facilityId)
                .bookingDate(bookingDate)
                .startTime(LocalTime.of(11, 0))
                .endTime(LocalTime.of(13, 0))
                .purpose("Robotics Club Meeting")
                .build();

        mockMvc.perform(post("/api/v1/bookings")
                        .header("Authorization", "Bearer " + studentToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(overlappingBooking)))
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.success").value(false));

        // 3. Availability endpoint should report false for overlapping window
        mockMvc.perform(get("/api/v1/bookings/availability")
                        .header("Authorization", "Bearer " + studentToken)
                        .param("facilityId", facilityId.toString())
                        .param("date", bookingDate.toString())
                        .param("startTime", "11:30:00")
                        .param("endTime", "12:30:00"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.data.available").value(false));

        // 4. Availability endpoint should report true for non-overlapping window (14:00 to 16:00)
        mockMvc.perform(get("/api/v1/bookings/availability")
                        .header("Authorization", "Bearer " + studentToken)
                        .param("facilityId", facilityId.toString())
                        .param("date", bookingDate.toString())
                        .param("startTime", "14:00:00")
                        .param("endTime", "16:00:00"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.data.available").value(true));
    }
}
