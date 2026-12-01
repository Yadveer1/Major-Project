package com.campusos.event.controller;

import com.campusos.common.response.ApiResponse;
import com.campusos.event.dto.EventDto;
import com.campusos.event.model.EventStatus;
import com.campusos.event.model.EventType;
import com.campusos.event.service.EventService;
import com.campusos.security.CurrentUser;
import com.campusos.security.UserPrincipal;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.web.PageableDefault;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;

@RestController
@RequestMapping("/api/v1/events")
@RequiredArgsConstructor
@Tag(name = "Events", description = "Campus events, hackathons, workshops, registrations, and QR-based attendance")
public class EventController {

    private final EventService eventService;

    @GetMapping
    @Operation(summary = "Search events", description = "Filter events by date, status, event type, club, and department")
    public ResponseEntity<ApiResponse<Page<EventDto.Response>>> searchEvents(
            @RequestParam(required = false) EventStatus status,
            @RequestParam(required = false) EventType eventType,
            @RequestParam(required = false) Long clubId,
            @RequestParam(required = false) Long departmentId,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate eventDate,
            @RequestParam(required = false) String query,
            @PageableDefault(size = 20, sort = "eventDate") Pageable pageable) {

        Page<EventDto.Response> page = eventService.searchEvents(
                status, eventType, clubId, departmentId, eventDate, query, pageable);
        return ResponseEntity.ok(ApiResponse.success(page));
    }

    @GetMapping("/{id}")
    @Operation(summary = "Get event by ID")
    public ResponseEntity<ApiResponse<EventDto.Response>> getEventById(@PathVariable Long id, @CurrentUser UserPrincipal currentUser) {
        return ResponseEntity.ok(ApiResponse.success(eventService.getEventById(id, currentUser)));
    }

    @PostMapping
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'ADMIN', 'HOD', 'FACULTY', 'CLUB_COORDINATOR')")
    @SecurityRequirement(name = "Bearer Authentication")
    @Operation(summary = "Create event", description = "Creates a new campus event or workshop")
    public ResponseEntity<ApiResponse<EventDto.Response>> createEvent(
            @Valid @RequestBody EventDto.CreateRequest request,
            @CurrentUser UserPrincipal currentUser) {
        EventDto.Response response = eventService.createEvent(request, currentUser);
        return new ResponseEntity<>(ApiResponse.created("Event created successfully", response), HttpStatus.CREATED);
    }

    @PatchMapping("/{id}/status")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'ADMIN', 'HOD')")
    @SecurityRequirement(name = "Bearer Authentication")
    @Operation(summary = "Update event status", description = "Approve, publish, or cancel an event")
    public ResponseEntity<ApiResponse<EventDto.Response>> updateStatus(
            @PathVariable Long id,
            @Valid @RequestBody EventDto.StatusUpdateRequest request,
            @CurrentUser UserPrincipal currentUser) {
        EventDto.Response response = eventService.updateStatus(id, request.getStatus(), currentUser);
        return ResponseEntity.ok(ApiResponse.success("Event status updated successfully", response));
    }

    @PostMapping("/{id}/register")
    @SecurityRequirement(name = "Bearer Authentication")
    @Operation(summary = "Register for event", description = "Student self-registration for an event with capacity enforcement")
    public ResponseEntity<ApiResponse<EventDto.RegistrationResponse>> registerForEvent(
            @PathVariable Long id,
            @CurrentUser UserPrincipal currentUser) {
        EventDto.RegistrationResponse response = eventService.registerForEvent(id, currentUser);
        return new ResponseEntity<>(ApiResponse.created("Registered for event successfully", response), HttpStatus.CREATED);
    }

    @DeleteMapping("/{id}/register")
    @SecurityRequirement(name = "Bearer Authentication")
    @Operation(summary = "Cancel event registration", description = "Cancels student's active registration for an event")
    public ResponseEntity<ApiResponse<Void>> cancelRegistration(
            @PathVariable Long id,
            @CurrentUser UserPrincipal currentUser) {
        eventService.cancelRegistration(id, currentUser);
        return ResponseEntity.ok(ApiResponse.ok("Registration cancelled successfully"));
    }

    @GetMapping("/{id}/registrations")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'ADMIN', 'HOD', 'FACULTY', 'CLUB_COORDINATOR', 'STAFF')")
    @SecurityRequirement(name = "Bearer Authentication")
    @Operation(summary = "Get event attendees list", description = "Paginated list of registered participants")
    public ResponseEntity<ApiResponse<Page<EventDto.RegistrationResponse>>> getEventRegistrations(
            @PathVariable Long id,
            @PageableDefault(size = 50) Pageable pageable) {
        Page<EventDto.RegistrationResponse> page = eventService.getEventRegistrations(id, pageable);
        return ResponseEntity.ok(ApiResponse.success(page));
    }

    @GetMapping("/{id}/attendance/qr")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'ADMIN', 'FACULTY', 'CLUB_COORDINATOR', 'STAFF')")
    @SecurityRequirement(name = "Bearer Authentication")
    @Operation(summary = "Generate attendance QR token", description = "Generates a signed temporary QR token payload for event attendance check-in")
    public ResponseEntity<ApiResponse<EventDto.QrTokenResponse>> generateAttendanceQr(
            @PathVariable Long id,
            @CurrentUser UserPrincipal currentUser) {
        EventDto.QrTokenResponse response = eventService.generateAttendanceQr(id, currentUser);
        return ResponseEntity.ok(ApiResponse.success(response));
    }

    @PostMapping("/{id}/attendance/scan")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'ADMIN', 'FACULTY', 'CLUB_COORDINATOR', 'STAFF')")
    @SecurityRequirement(name = "Bearer Authentication")
    @Operation(summary = "Scan student attendance", description = "Validates the QR token and marks verified student attendance")
    public ResponseEntity<ApiResponse<EventDto.AttendanceResponse>> scanAttendance(
            @PathVariable Long id,
            @Valid @RequestBody EventDto.AttendanceScanRequest request,
            @CurrentUser UserPrincipal currentUser) {
        EventDto.AttendanceResponse response = eventService.scanAttendance(id, request, currentUser);
        return ResponseEntity.ok(ApiResponse.success("Attendance verified and recorded successfully", response));
    }
}
