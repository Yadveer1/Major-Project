package com.campusos.booking.controller;

import com.campusos.booking.dto.BookingDto;
import com.campusos.booking.model.BookingStatus;
import com.campusos.booking.service.BookingService;
import com.campusos.common.response.ApiResponse;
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
import java.time.LocalTime;

@RestController
@RequestMapping("/api/v1/bookings")
@RequiredArgsConstructor
@Tag(name = "Bookings", description = "Facility and room booking management with strict conflict prevention")
@SecurityRequirement(name = "Bearer Authentication")
public class BookingController {

    private final BookingService bookingService;

    @GetMapping("/availability")
    @Operation(summary = "Check facility availability", description = "Verifies whether a facility is available for a given date and time range")
    public ResponseEntity<ApiResponse<BookingDto.AvailabilityResponse>> checkAvailability(
            @RequestParam Long facilityId,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate date,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.TIME) LocalTime startTime,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.TIME) LocalTime endTime) {

        BookingDto.AvailabilityResponse response = bookingService.checkAvailability(facilityId, date, startTime, endTime);
        return ResponseEntity.ok(ApiResponse.success(response));
    }

    @GetMapping
    @Operation(summary = "Search bookings", description = "Paginated search across bookings filtered by facility, date, and status")
    public ResponseEntity<ApiResponse<Page<BookingDto.Response>>> searchBookings(
            @RequestParam(required = false) Long facilityId,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate bookingDate,
            @RequestParam(required = false) BookingStatus status,
            @CurrentUser UserPrincipal currentUser,
            @PageableDefault(size = 20, sort = "bookingDate") Pageable pageable) {

        Page<BookingDto.Response> page = bookingService.searchBookings(facilityId, bookingDate, status, currentUser, pageable);
        return ResponseEntity.ok(ApiResponse.success(page));
    }

    @GetMapping("/{id}")
    @Operation(summary = "Get booking by ID")
    public ResponseEntity<ApiResponse<BookingDto.Response>> getBookingById(
            @PathVariable Long id,
            @CurrentUser UserPrincipal currentUser) {
        BookingDto.Response response = bookingService.getBookingById(id, currentUser);
        return ResponseEntity.ok(ApiResponse.success(response));
    }

    @PostMapping
    @Operation(summary = "Request facility booking", description = "Submits a booking request. Strictly validates against overlapping bookings.")
    public ResponseEntity<ApiResponse<BookingDto.Response>> createBooking(
            @Valid @RequestBody BookingDto.CreateRequest request,
            @CurrentUser UserPrincipal currentUser) {
        BookingDto.Response response = bookingService.createBooking(request, currentUser);
        return new ResponseEntity<>(ApiResponse.created("Booking request submitted successfully", response), HttpStatus.CREATED);
    }

    @PatchMapping("/{id}/approval")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'ADMIN', 'HOD')")
    @Operation(summary = "Approve or reject booking", description = "Restricted to HOD and Admin. Approves or rejects a pending booking.")
    public ResponseEntity<ApiResponse<BookingDto.Response>> processApproval(
            @PathVariable Long id,
            @Valid @RequestBody BookingDto.ApprovalRequest request,
            @CurrentUser UserPrincipal currentUser) {
        BookingDto.Response response = bookingService.processApproval(id, request, currentUser);
        return ResponseEntity.ok(ApiResponse.success("Booking decision recorded successfully", response));
    }

    @PostMapping("/{id}/cancel")
    @Operation(summary = "Cancel booking", description = "Cancels a pending or approved booking")
    public ResponseEntity<ApiResponse<BookingDto.Response>> cancelBooking(
            @PathVariable Long id,
            @CurrentUser UserPrincipal currentUser) {
        BookingDto.Response response = bookingService.cancelBooking(id, currentUser);
        return ResponseEntity.ok(ApiResponse.success("Booking cancelled successfully", response));
    }
}
