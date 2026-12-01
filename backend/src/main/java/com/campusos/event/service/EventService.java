package com.campusos.event.service;

import com.campusos.audit.service.AuditLogService;
import com.campusos.club.model.Club;
import com.campusos.club.repository.ClubRepository;
import com.campusos.common.exception.BadRequestException;
import com.campusos.common.exception.ConflictException;
import com.campusos.common.exception.DuplicateResourceException;
import com.campusos.common.exception.ResourceNotFoundException;
import com.campusos.common.sequence.SequenceGeneratorService;
import com.campusos.department.model.Department;
import com.campusos.department.repository.DepartmentRepository;
import com.campusos.event.dto.EventDto;
import com.campusos.event.model.*;
import com.campusos.event.repository.EventAttendanceRepository;
import com.campusos.event.repository.EventRegistrationRepository;
import com.campusos.event.repository.EventRepository;
import com.campusos.facility.model.Facility;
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

@Slf4j
@Service
@RequiredArgsConstructor
public class EventService {

    private final EventRepository eventRepository;
    private final EventRegistrationRepository registrationRepository;
    private final EventAttendanceRepository attendanceRepository;
    private final ClubRepository clubRepository;
    private final DepartmentRepository departmentRepository;
    private final FacilityRepository facilityRepository;
    private final UserRepository userRepository;
    private final SequenceGeneratorService sequenceGeneratorService;
    private final QrAttendanceService qrAttendanceService;
    private final AuditLogService auditLogService;

    @Transactional(readOnly = true)
    public Page<EventDto.Response> searchEvents(
            EventStatus status, EventType eventType, Long clubId, Long deptId,
            LocalDate eventDate, String query, Pageable pageable) {
        return eventRepository.searchEvents(status, eventType, clubId, deptId, eventDate, query, pageable)
                .map(EventDto.Response::fromEntity);
    }

    @Transactional(readOnly = true)
    public EventDto.Response getEventById(Long id, UserPrincipal currentUser) {
        Event event = getEventEntity(id);
        EventDto.Response response = EventDto.Response.fromEntity(event);
        response.setRegistered(currentUser != null && registrationRepository.existsByEventIdAndStudentIdAndStatus(id, currentUser.getId(), RegistrationStatus.REGISTERED));
        return response;
    }

    @Transactional
    public EventDto.Response createEvent(EventDto.CreateRequest request, UserPrincipal currentUser) {
        if (request.getStartTime().isAfter(request.getEndTime()) || request.getStartTime().equals(request.getEndTime())) {
            throw new BadRequestException("Start time must be before end time");
        }

        User organizer = userRepository.findById(currentUser.getId())
                .orElseThrow(() -> new ResourceNotFoundException("User", "id", currentUser.getId()));

        Club club = null;
        if (request.getClubId() != null) {
            club = clubRepository.findById(request.getClubId())
                    .orElseThrow(() -> new ResourceNotFoundException("Club", "id", request.getClubId()));
        }

        Department dept = null;
        if (request.getDepartmentId() != null) {
            dept = departmentRepository.findById(request.getDepartmentId())
                    .orElseThrow(() -> new ResourceNotFoundException("Department", "id", request.getDepartmentId()));
        }

        Facility facility = null;
        if (request.getVenueFacilityId() != null) {
            facility = facilityRepository.findById(request.getVenueFacilityId())
                    .orElseThrow(() -> new ResourceNotFoundException("Facility", "id", request.getVenueFacilityId()));
        }

        String eventNumber = sequenceGeneratorService.nextEventNumber();
        EventStatus initialStatus = (currentUser.getRole().equals(RoleType.SUPER_ADMIN.name()) ||
                currentUser.getRole().equals(RoleType.ADMIN.name()))
                ? EventStatus.APPROVED
                : EventStatus.PENDING_APPROVAL;

        Event event = Event.builder()
                .eventNumber(eventNumber)
                .title(request.getTitle().trim())
                .description(request.getDescription().trim())
                .organizer(organizer)
                .club(club)
                .department(dept)
                .venueFacility(facility)
                .venueName(request.getVenueName() != null ? request.getVenueName().trim() : (facility != null ? facility.getName() : "Campus"))
                .eventDate(request.getEventDate())
                .startTime(request.getStartTime())
                .endTime(request.getEndTime())
                .capacity(request.getCapacity())
                .registeredCount(0)
                .registrationDeadline(request.getRegistrationDeadline())
                .eventType(request.getEventType() != null ? request.getEventType() : EventType.WORKSHOP)
                .rules(request.getRules())
                .status(initialStatus)
                .build();

        Event saved = eventRepository.save(event);
        auditLogService.recordAction(currentUser.getEmail(), "CREATE_EVENT", "EVENT",
                saved.getId().toString(), null, "Created event " + eventNumber, null);

        log.info("Created Event {} ({}) by {}", eventNumber, saved.getTitle(), organizer.getEmail());
        return EventDto.Response.fromEntity(saved);
    }

    @Transactional
    public EventDto.Response updateStatus(Long id, EventStatus newStatus, UserPrincipal currentUser) {
        Event event = getEventEntity(id);
        EventStatus oldStatus = event.getStatus();
        event.setStatus(newStatus);
        Event updated = eventRepository.save(event);

        auditLogService.recordAction(currentUser.getEmail(), "UPDATE_EVENT_STATUS", "EVENT",
                id.toString(), oldStatus.name(), newStatus.name(), null);

        return EventDto.Response.fromEntity(updated);
    }

    /**
     * Concurrency-safe event registration.
     * Uses pessimistic lock on Event to guarantee registeredCount never exceeds capacity.
     */
    @Transactional
    public EventDto.RegistrationResponse registerForEvent(Long eventId, UserPrincipal currentUser) {
        Event event = eventRepository.findByIdForUpdate(eventId)
                .orElseThrow(() -> new ResourceNotFoundException("Event", "id", eventId));

        if (event.getStatus() != EventStatus.APPROVED && event.getStatus() != EventStatus.PUBLISHED && event.getStatus() != EventStatus.ONGOING) {
            throw new BadRequestException("Event is currently not open for registrations (Status: " + event.getStatus() + ")");
        }

        if (Instant.now().isAfter(event.getRegistrationDeadline())) {
            throw new BadRequestException("Event registration deadline has passed");
        }

        if (event.getRegisteredCount() >= event.getCapacity()) {
            throw new ConflictException("Event has reached its maximum participant capacity (" + event.getCapacity() + ")");
        }

        User student = userRepository.findById(currentUser.getId())
                .orElseThrow(() -> new ResourceNotFoundException("User", "id", currentUser.getId()));

        if (registrationRepository.existsByEventIdAndStudentIdAndStatus(eventId, student.getId(), RegistrationStatus.REGISTERED)) {
            throw new DuplicateResourceException("You are already registered for this event");
        }

        EventRegistration registration = registrationRepository.findByEventIdAndStudentId(eventId, student.getId()).orElseGet(() -> EventRegistration.builder()
                .event(event)
                .student(student)
                .build());
        registration.setStatus(RegistrationStatus.REGISTERED);
        registration.setRegisteredAt(Instant.now());

        EventRegistration saved = registrationRepository.save(registration);

        // Atomic capacity count increment
        event.setRegisteredCount(event.getRegisteredCount() + 1);
        eventRepository.save(event);

        auditLogService.recordAction(currentUser.getEmail(), "REGISTER_EVENT", "EVENT_REGISTRATION",
                saved.getId().toString(), null, "Registered for event " + event.getEventNumber(), null);

        log.info("Student {} registered for event {} (Count: {}/{})",
                student.getEmail(), event.getEventNumber(), event.getRegisteredCount(), event.getCapacity());

        return EventDto.RegistrationResponse.fromEntity(saved);
    }

    @Transactional
    public void cancelRegistration(Long eventId, UserPrincipal currentUser) {
        Event event = eventRepository.findByIdForUpdate(eventId)
                .orElseThrow(() -> new ResourceNotFoundException("Event", "id", eventId));

        EventRegistration registration = registrationRepository.findByEventIdAndStudentId(eventId, currentUser.getId())
                .orElseThrow(() -> new ResourceNotFoundException("EventRegistration for eventId=" + eventId));

        if (registration.getStatus() != RegistrationStatus.REGISTERED) {
            throw new BadRequestException("Registration is not in an active registered state");
        }

        registration.setStatus(RegistrationStatus.CANCELLED);
        registrationRepository.save(registration);

        if (event.getRegisteredCount() > 0) {
            event.setRegisteredCount(event.getRegisteredCount() - 1);
            eventRepository.save(event);
        }

        auditLogService.recordAction(currentUser.getEmail(), "CANCEL_EVENT_REGISTRATION", "EVENT_REGISTRATION",
                registration.getId().toString(), null, "Cancelled registration for " + event.getEventNumber(), null);
    }

    @Transactional(readOnly = true)
    public Page<EventDto.RegistrationResponse> getEventRegistrations(Long eventId, Pageable pageable) {
        return registrationRepository.findAllByEventId(eventId, pageable)
                .map(EventDto.RegistrationResponse::fromEntity);
    }

    public EventDto.QrTokenResponse generateAttendanceQr(Long eventId, UserPrincipal currentUser) {
        Event event = getEventEntity(eventId);
        String token = qrAttendanceService.generateAttendanceQrPayload(eventId);

        return EventDto.QrTokenResponse.builder()
                .eventId(event.getId())
                .eventNumber(event.getEventNumber())
                .qrToken(token)
                .instructions("Display this QR code for verification. Token is cryptographically signed and expires in 30 minutes.")
                .build();
    }

    @Transactional
    public EventDto.AttendanceResponse scanAttendance(Long eventId, EventDto.AttendanceScanRequest request, UserPrincipal currentUser) {
        EventAttendance attendance = qrAttendanceService.verifyAndRecordAttendance(
                eventId, request.getQrToken(), request.getStudentId(), currentUser.getId());

        auditLogService.recordAction(currentUser.getEmail(), "SCAN_ATTENDANCE", "EVENT_ATTENDANCE",
                attendance.getId().toString(), null, "Verified student id=" + request.getStudentId(), null);

        return EventDto.AttendanceResponse.fromEntity(attendance);
    }

    private Event getEventEntity(Long id) {
        return eventRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Event", "id", id));
    }
}
