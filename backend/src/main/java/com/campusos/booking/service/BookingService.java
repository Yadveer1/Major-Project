package com.campusos.booking.service;

import com.campusos.audit.service.AuditLogService;
import com.campusos.booking.dto.BookingDto;
import com.campusos.booking.model.BookingStatus;
import com.campusos.booking.model.FacilityBooking;
import com.campusos.booking.repository.FacilityBookingRepository;
import com.campusos.common.exception.BadRequestException;
import com.campusos.common.exception.BookingConflictException;
import com.campusos.common.exception.ForbiddenException;
import com.campusos.common.exception.ResourceNotFoundException;
import com.campusos.facility.model.Facility;
import com.campusos.facility.model.FacilityStatus;
import com.campusos.facility.repository.FacilityRepository;
import com.campusos.security.UserPrincipal;
import com.campusos.user.model.RoleType;
import com.campusos.user.model.User;
import com.campusos.user.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.time.LocalDate;
import java.time.LocalTime;
import java.util.List;

@Slf4j
@Service
@RequiredArgsConstructor
public class BookingService {

    private final FacilityBookingRepository bookingRepository;
    private final FacilityRepository facilityRepository;
    private final UserRepository userRepository;
    private final AuditLogService auditLogService;
    private final com.campusos.notification.service.NotificationService notificationService;

    @Transactional(readOnly = true)
    public BookingDto.AvailabilityResponse checkAvailability(Long facilityId, LocalDate date, LocalTime startTime, LocalTime endTime) {
        if (startTime.isAfter(endTime) || startTime.equals(endTime)) {
            throw new BadRequestException("Start time must be before end time");
        }

        List<BookingStatus> activeStatuses = List.of(BookingStatus.PENDING, BookingStatus.APPROVED);
        List<FacilityBooking> overlapping = bookingRepository.findOverlappingBookings(
                facilityId, date, startTime, endTime, activeStatuses, null);

        List<FacilityBooking> allDayBookings = bookingRepository.findAllByFacilityIdAndBookingDateAndStatusIn(
                facilityId, date, activeStatuses);

        List<BookingDto.ScheduleSlot> slots = allDayBookings.stream()
                .map(b -> new BookingDto.ScheduleSlot(b.getStartTime(), b.getEndTime(), b.getStatus(), b.getPurpose()))
                .toList();

        boolean isFree = overlapping.isEmpty();
        String message = isFree
                ? "Facility is available for the requested time window"
                : String.format("Facility has %d conflicting booking(s) during requested time", overlapping.size());

        return new BookingDto.AvailabilityResponse(isFree, message, slots);
    }

    @Transactional(readOnly = true)
    public Page<BookingDto.Response> searchBookings(
            Long facilityId, LocalDate bookingDate, BookingStatus status,
            UserPrincipal currentUser, Pageable pageable) {

        Long requesterId = null;
        if (isNormalUser(currentUser)) {
            requesterId = currentUser.getId();
        }

        Page<FacilityBooking> bookings = bookingRepository.searchBookings(
                facilityId, requesterId, bookingDate, status, pageable);

        return bookings.map(BookingDto.Response::fromEntity);
    }

    @Transactional(readOnly = true)
    public BookingDto.Response getBookingById(Long id, UserPrincipal currentUser) {
        FacilityBooking booking = getBookingEntity(id);
        if (isNormalUser(currentUser) && !booking.getRequester().getId().equals(currentUser.getId())) {
            throw new ForbiddenException("You are not authorized to view this booking");
        }
        return BookingDto.Response.fromEntity(booking);
    }

    /**
     * Concurrency-safe booking creation.
     * Uses pessimistic write lock on the facility to prevent simultaneous overlapping bookings.
     */
    @Transactional
    public BookingDto.Response createBooking(BookingDto.CreateRequest dto, UserPrincipal currentUser) {
        if (dto.getStartTime().isAfter(dto.getEndTime()) || dto.getStartTime().equals(dto.getEndTime())) {
            throw new BadRequestException("Start time must be strictly before end time");
        }

        // Concurrency Lock: Lock the facility row during booking creation
        Facility facility = facilityRepository.findByIdForUpdate(dto.getFacilityId())
                .orElseThrow(() -> new ResourceNotFoundException("Facility", "id", dto.getFacilityId()));

        if (facility.getStatus() != FacilityStatus.AVAILABLE) {
            throw new BadRequestException("Facility is currently not available for booking (Status: " + facility.getStatus() + ")");
        }

        User requester = userRepository.findById(currentUser.getId())
                .orElseThrow(() -> new ResourceNotFoundException("User", "id", currentUser.getId()));

        // Concurrency & Overlap Conflict Check
        List<BookingStatus> conflictingStatuses = List.of(BookingStatus.PENDING, BookingStatus.APPROVED);
        List<FacilityBooking> conflicts = bookingRepository.findOverlappingBookings(
                dto.getFacilityId(), dto.getBookingDate(), dto.getStartTime(), dto.getEndTime(),
                conflictingStatuses, null);

        if (!conflicts.isEmpty()) {
            FacilityBooking conflict = conflicts.get(0);
            throw new BookingConflictException(String.format(
                    "Booking conflict: Facility '%s' is already booked/requested from %s to %s on %s (Status: %s)",
                    facility.getName(), conflict.getStartTime(), conflict.getEndTime(),
                    conflict.getBookingDate(), conflict.getStatus()));
        }

        FacilityBooking booking = FacilityBooking.builder()
                .facility(facility)
                .requester(requester)
                .purpose(dto.getPurpose().trim())
                .bookingDate(dto.getBookingDate())
                .startTime(dto.getStartTime())
                .endTime(dto.getEndTime())
                .status(BookingStatus.PENDING)
                .build();

        FacilityBooking saved = bookingRepository.save(booking);

        auditLogService.recordAction(currentUser.getEmail(), "CREATE_BOOKING", "FACILITY_BOOKING",
                saved.getId().toString(), null,
                String.format("Requested %s on %s %s-%s", facility.getName(), saved.getBookingDate(),
                        saved.getStartTime(), saved.getEndTime()), null);

        log.info("Booking created id={} for facility={} date={} time={}-{} by user={}",
                saved.getId(), facility.getName(), saved.getBookingDate(), saved.getStartTime(), saved.getEndTime(), requester.getEmail());

        return BookingDto.Response.fromEntity(saved);
    }

    @Transactional
    public BookingDto.Response processApproval(Long id, BookingDto.ApprovalRequest dto, UserPrincipal currentUser) {
        FacilityBooking booking = getBookingEntity(id);

        if (booking.getStatus() != BookingStatus.PENDING) {
            throw new BadRequestException("Only PENDING bookings can be approved or rejected (Current status: " + booking.getStatus() + ")");
        }

        User approver = userRepository.findById(currentUser.getId())
                .orElseThrow(() -> new ResourceNotFoundException("User", "id", currentUser.getId()));

        if (Boolean.TRUE.equals(dto.getApproved())) {
            // Re-verify no approved overlap exists
            List<FacilityBooking> approvedOverlaps = bookingRepository.findOverlappingBookings(
                    booking.getFacility().getId(), booking.getBookingDate(), booking.getStartTime(), booking.getEndTime(),
                    List.of(BookingStatus.APPROVED), booking.getId());

            if (!approvedOverlaps.isEmpty()) {
                throw new BookingConflictException("Cannot approve: An overlapping approved booking already exists for this time slot");
            }

            booking.setStatus(BookingStatus.APPROVED);
            booking.setApprovedBy(approver);
            booking.setApprovedAt(Instant.now());
        } else {
            booking.setStatus(BookingStatus.REJECTED);
            booking.setApprovedBy(approver);
            booking.setApprovedAt(Instant.now());
            booking.setRejectionReason(dto.getRejectionReason());
        }

        FacilityBooking updated = bookingRepository.save(booking);

        notificationService.sendNotification(updated.getRequester(),
                Boolean.TRUE.equals(dto.getApproved()) ? com.campusos.notification.model.NotificationType.BOOKING_APPROVED : com.campusos.notification.model.NotificationType.BOOKING_REJECTED,
                "Booking decision", "Your booking for " + updated.getFacility().getName() + " was " + updated.getStatus() + ".", "BOOKING", id.toString());

        auditLogService.recordAction(currentUser.getEmail(), "DECIDE_BOOKING", "FACILITY_BOOKING",
                id.toString(), BookingStatus.PENDING.name(), updated.getStatus().name(), null);

        log.info("Booking id={} decided as {} by approver={}", id, updated.getStatus(), approver.getEmail());
        return BookingDto.Response.fromEntity(updated);
    }

    @Transactional
    public BookingDto.Response cancelBooking(Long id, UserPrincipal currentUser) {
        FacilityBooking booking = getBookingEntity(id);

        if (isNormalUser(currentUser) && !booking.getRequester().getId().equals(currentUser.getId())) {
            throw new ForbiddenException("You cannot cancel another user's booking");
        }

        if (booking.getStatus() != BookingStatus.PENDING && booking.getStatus() != BookingStatus.APPROVED) {
            throw new BadRequestException("Cannot cancel booking in status: " + booking.getStatus());
        }

        BookingStatus oldStatus = booking.getStatus();
        booking.setStatus(BookingStatus.CANCELLED);
        FacilityBooking updated = bookingRepository.save(booking);

        auditLogService.recordAction(currentUser.getEmail(), "CANCEL_BOOKING", "FACILITY_BOOKING",
                id.toString(), oldStatus.name(), BookingStatus.CANCELLED.name(), null);

        return BookingDto.Response.fromEntity(updated);
    }

    private FacilityBooking getBookingEntity(Long id) {
        return bookingRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("FacilityBooking", "id", id));
    }

    private boolean isNormalUser(UserPrincipal user) {
        return user.getRole().equals(RoleType.STUDENT.name());
    }
}
