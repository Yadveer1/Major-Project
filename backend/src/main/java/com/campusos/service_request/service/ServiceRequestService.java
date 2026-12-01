package com.campusos.service_request.service;

import com.campusos.audit.service.AuditLogService;
import com.campusos.common.enums.Priority;
import com.campusos.common.exception.BadRequestException;
import com.campusos.common.exception.ForbiddenException;
import com.campusos.common.exception.ResourceNotFoundException;
import com.campusos.common.sequence.SequenceGeneratorService;
import com.campusos.department.model.Department;
import com.campusos.department.repository.DepartmentRepository;
import com.campusos.security.UserPrincipal;
import com.campusos.service_request.dto.ServiceRequestDto;
import com.campusos.service_request.model.ServiceRequest;
import com.campusos.service_request.model.ServiceRequestStatus;
import com.campusos.service_request.model.ServiceTimeline;
import com.campusos.service_request.model.ServiceType;
import com.campusos.service_request.repository.ServiceRequestRepository;
import com.campusos.service_request.repository.ServiceTimelineRepository;
import com.campusos.service_request.repository.ServiceTypeRepository;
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
import java.util.List;

@Slf4j
@Service
@RequiredArgsConstructor
public class ServiceRequestService {

    private final ServiceRequestRepository requestRepository;
    private final ServiceTypeRepository typeRepository;
    private final ServiceTimelineRepository timelineRepository;
    private final UserRepository userRepository;
    private final DepartmentRepository departmentRepository;
    private final SequenceGeneratorService sequenceGeneratorService;
    private final AuditLogService auditLogService;
    private final com.campusos.notification.service.NotificationService notificationService;

    @Transactional(readOnly = true)
    public List<ServiceRequestDto.ServiceTypeResponse> getActiveServiceTypes() {
        return typeRepository.findAllByActiveTrue().stream()
                .map(ServiceRequestDto.ServiceTypeResponse::fromEntity)
                .toList();
    }

    @Transactional(readOnly = true)
    public Page<ServiceRequestDto.Response> searchRequests(
            Long deptId, Long staffId, ServiceRequestStatus status, String query,
            UserPrincipal currentUser, Pageable pageable) {

        Long requesterId = null;
        // If student or normal faculty (non-admin/non-HOD/non-staff), restrict to own requests
        if (isNormalUser(currentUser)) {
            requesterId = currentUser.getId();
        }

        Page<ServiceRequest> requests = requestRepository.searchServiceRequests(
                requesterId, deptId, staffId, status, query, pageable);

        return requests.map(ServiceRequestDto.Response::fromEntity);
    }

    @Transactional(readOnly = true)
    public ServiceRequestDto.Response getRequestById(Long id, UserPrincipal currentUser) {
        ServiceRequest req = getRequestEntity(id);
        validateAccess(req, currentUser);

        ServiceRequestDto.Response response = ServiceRequestDto.Response.fromEntity(req);
        List<ServiceTimeline> timelines = timelineRepository.findAllByServiceRequestIdOrderByCreatedAtAsc(id);
        response.setTimeline(timelines.stream().map(ServiceRequestDto.TimelineResponse::fromEntity).toList());

        return response;
    }

    @Transactional
    public ServiceRequestDto.Response createRequest(ServiceRequestDto.CreateRequest dto, UserPrincipal currentUser) {
        ServiceType serviceType = typeRepository.findById(dto.getServiceTypeId())
                .orElseThrow(() -> new ResourceNotFoundException("ServiceType", "id", dto.getServiceTypeId()));

        User requester = userRepository.findById(currentUser.getId())
                .orElseThrow(() -> new ResourceNotFoundException("User", "id", currentUser.getId()));

        String requestNumber = sequenceGeneratorService.nextRequestNumber();

        ServiceRequest req = ServiceRequest.builder()
                .requestNumber(requestNumber)
                .title(dto.getTitle().trim())
                .description(dto.getDescription().trim())
                .requester(requester)
                .serviceType(serviceType)
                .assignedDepartment(serviceType.getTargetDepartment())
                .priority(dto.getPriority() != null ? dto.getPriority() : Priority.MEDIUM)
                .status(ServiceRequestStatus.SUBMITTED)
                .build();

        ServiceRequest saved = requestRepository.save(req);

        // Record initial timeline
        recordTimeline(saved, "REQUEST_SUBMITTED", null, ServiceRequestStatus.SUBMITTED, requester, "Request submitted by user");

        auditLogService.recordAction(currentUser.getEmail(), "CREATE_SERVICE_REQUEST", "SERVICE_REQUEST",
                saved.getId().toString(), null, "Created request " + requestNumber, null);

        log.info("Created Service Request {} by user {}", requestNumber, requester.getEmail());
        return ServiceRequestDto.Response.fromEntity(saved);
    }

    @Transactional
    public ServiceRequestDto.Response assignRequest(Long id, ServiceRequestDto.AssignRequest dto, UserPrincipal currentUser) {
        ServiceRequest req = getRequestEntity(id);
        User actor = userRepository.findById(currentUser.getId()).orElse(null);

        if (dto.getDepartmentId() != null) {
            Department dept = departmentRepository.findById(dto.getDepartmentId())
                    .orElseThrow(() -> new ResourceNotFoundException("Department", "id", dto.getDepartmentId()));
            req.setAssignedDepartment(dept);
        }

        if (dto.getStaffId() != null) {
            User staff = userRepository.findById(dto.getStaffId())
                    .orElseThrow(() -> new ResourceNotFoundException("User", "id", dto.getStaffId()));
            req.setAssignedStaff(staff);
        }

        ServiceRequestStatus fromStatus = req.getStatus();
        req.setStatus(ServiceRequestStatus.ASSIGNED);
        ServiceRequest updated = requestRepository.save(req);

        String note = (dto.getRemarks() != null) ? dto.getRemarks() : "Assigned to staff";
        recordTimeline(updated, "REQUEST_ASSIGNED", fromStatus, ServiceRequestStatus.ASSIGNED, actor, note);

        auditLogService.recordAction(currentUser.getEmail(), "ASSIGN_SERVICE_REQUEST", "SERVICE_REQUEST",
                id.toString(), fromStatus.name(), ServiceRequestStatus.ASSIGNED.name(), null);

        return ServiceRequestDto.Response.fromEntity(updated);
    }

    @Transactional
    public ServiceRequestDto.Response updateStatus(Long id, ServiceRequestDto.StatusUpdateRequest dto, UserPrincipal currentUser) {
        ServiceRequest req = getRequestEntity(id);
        User actor = userRepository.findById(currentUser.getId()).orElse(null);

        ServiceRequestStatus currentStatus = req.getStatus();
        ServiceRequestStatus nextStatus = dto.getStatus();

        // Validate allowed state transitions
        validateTransition(currentStatus, nextStatus);

        req.setStatus(nextStatus);
        if (dto.getRemarks() != null) {
            req.setRemarks(dto.getRemarks());
        }
        if (nextStatus == ServiceRequestStatus.COMPLETED || nextStatus == ServiceRequestStatus.CLOSED) {
            req.setCompletedAt(Instant.now());
        }

        ServiceRequest updated = requestRepository.save(req);
        recordTimeline(updated, "STATUS_UPDATED", currentStatus, nextStatus, actor, dto.getRemarks());

        notificationService.sendNotification(updated.getRequester(), com.campusos.notification.model.NotificationType.REQUEST_UPDATED,
                "Service request updated", "Your request " + updated.getRequestNumber() + " is now " + nextStatus + ".", "SERVICE_REQUEST", id.toString());

        auditLogService.recordAction(currentUser.getEmail(), "UPDATE_SERVICE_REQUEST_STATUS", "SERVICE_REQUEST",
                id.toString(), currentStatus.name(), nextStatus.name(), null);

        return ServiceRequestDto.Response.fromEntity(updated);
    }

    private void validateTransition(ServiceRequestStatus current, ServiceRequestStatus target) {
        if (current == target) return;

        boolean allowed = switch (current) {
            case SUBMITTED -> target == ServiceRequestStatus.UNDER_REVIEW || target == ServiceRequestStatus.APPROVED
                    || target == ServiceRequestStatus.REJECTED || target == ServiceRequestStatus.ASSIGNED;
            case UNDER_REVIEW -> target == ServiceRequestStatus.APPROVED || target == ServiceRequestStatus.REJECTED
                    || target == ServiceRequestStatus.ASSIGNED;
            case APPROVED -> target == ServiceRequestStatus.ASSIGNED || target == ServiceRequestStatus.IN_PROGRESS;
            case ASSIGNED -> target == ServiceRequestStatus.IN_PROGRESS || target == ServiceRequestStatus.REJECTED;
            case IN_PROGRESS -> target == ServiceRequestStatus.COMPLETED || target == ServiceRequestStatus.CLOSED;
            case COMPLETED -> target == ServiceRequestStatus.CLOSED;
            case REJECTED, CLOSED -> false;
        };

        if (!allowed) {
            throw new BadRequestException("Invalid request status transition from " + current + " to " + target);
        }
    }

    private void recordTimeline(ServiceRequest req, String action, ServiceRequestStatus from,
                                ServiceRequestStatus to, User actor, String notes) {
        ServiceTimeline timeline = ServiceTimeline.builder()
                .serviceRequest(req)
                .action(action)
                .fromStatus(from)
                .toStatus(to)
                .actor(actor)
                .notes(notes)
                .createdAt(Instant.now())
                .build();
        timelineRepository.save(timeline);
    }

    private ServiceRequest getRequestEntity(Long id) {
        return requestRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("ServiceRequest", "id", id));
    }

    private void validateAccess(ServiceRequest req, UserPrincipal currentUser) {
        if (isNormalUser(currentUser) && !req.getRequester().getId().equals(currentUser.getId())) {
            throw new ForbiddenException("You are not authorized to view this service request");
        }
    }

    private boolean isNormalUser(UserPrincipal user) {
        return user.getRole().equals(RoleType.STUDENT.name());
    }
}
