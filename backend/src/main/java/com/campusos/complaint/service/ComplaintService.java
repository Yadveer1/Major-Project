package com.campusos.complaint.service;

import com.campusos.audit.service.AuditLogService;
import com.campusos.common.enums.Priority;
import com.campusos.common.exception.BadRequestException;
import com.campusos.common.exception.ForbiddenException;
import com.campusos.common.exception.ResourceNotFoundException;
import com.campusos.common.sequence.SequenceGeneratorService;
import com.campusos.complaint.dto.ComplaintDto;
import com.campusos.complaint.model.*;
import com.campusos.complaint.repository.ComplaintCategoryRepository;
import com.campusos.complaint.repository.ComplaintCommentRepository;
import com.campusos.complaint.repository.ComplaintRepository;
import com.campusos.complaint.repository.ComplaintTimelineRepository;
import com.campusos.department.model.Department;
import com.campusos.department.repository.DepartmentRepository;
import com.campusos.security.UserPrincipal;
import com.campusos.sla.model.SlaStatus;
import com.campusos.sla.service.SlaService;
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
public class ComplaintService {

    private final ComplaintRepository complaintRepository;
    private final ComplaintCategoryRepository categoryRepository;
    private final ComplaintTimelineRepository timelineRepository;
    private final ComplaintCommentRepository commentRepository;
    private final DepartmentRepository departmentRepository;
    private final UserRepository userRepository;
    private final SequenceGeneratorService sequenceGeneratorService;
    private final ComplaintClassificationService classificationService;
    private final DuplicateComplaintDetectionService duplicateDetectionService;
    private final SlaService slaService;
    private final AuditLogService auditLogService;
    private final com.campusos.notification.service.NotificationService notificationService;

    @Transactional(readOnly = true)
    public List<ComplaintDto.CategoryResponse> getActiveCategories() {
        return categoryRepository.findAllByActiveTrue().stream()
                .map(ComplaintDto.CategoryResponse::fromEntity)
                .toList();
    }

    @Transactional(readOnly = true)
    public Page<ComplaintDto.Response> searchComplaints(
            Long categoryId, Long deptId, Long staffId, Priority priority,
            ComplaintStatus status, SlaStatus slaStatus, String query,
            UserPrincipal currentUser, Pageable pageable) {

        Long reporterId = null;
        if (isStudent(currentUser)) {
            reporterId = currentUser.getId();
        }

        Page<Complaint> complaints = complaintRepository.searchComplaints(
                reporterId, categoryId, deptId, staffId, priority, status, slaStatus, query, pageable);

        return complaints.map(c -> {
            c.setSlaStatus(slaService.evaluateCurrentStatus(c));
            return ComplaintDto.Response.fromEntity(c);
        });
    }

    @Transactional(readOnly = true)
    public ComplaintDto.Response getComplaintById(Long id, UserPrincipal currentUser) {
        Complaint complaint = getComplaintEntity(id);
        validateComplaintAccess(complaint, currentUser);

        // Real-time SLA calculation
        complaint.setSlaStatus(slaService.evaluateCurrentStatus(complaint));

        ComplaintDto.Response response = ComplaintDto.Response.fromEntity(complaint);

        // Timelines
        List<ComplaintTimeline> timelines = timelineRepository.findAllByComplaintIdOrderByCreatedAtAsc(id);
        response.setTimeline(timelines.stream().map(ComplaintDto.TimelineResponse::fromEntity).toList());

        // Comments (filter internal notes if student)
        List<ComplaintComment> comments = isStudent(currentUser)
                ? commentRepository.findAllByComplaintIdAndIsInternalFalseOrderByCreatedAtAsc(id)
                : commentRepository.findAllByComplaintIdOrderByCreatedAtAsc(id);
        response.setComments(comments.stream().map(ComplaintDto.CommentResponse::fromEntity).toList());

        return response;
    }

    @Transactional
    public ComplaintDto.Response createComplaint(ComplaintDto.CreateRequest dto, UserPrincipal currentUser) {
        User reporter = userRepository.findById(currentUser.getId())
                .orElseThrow(() -> new ResourceNotFoundException("User", "id", currentUser.getId()));

        // Run smart deterministic classification
        ComplaintClassificationService.ClassificationResult classification =
                classificationService.classify(dto.getTitle(), dto.getDescription(), dto.getLocation());

        // Resolve Category
        ComplaintCategory category;
        if (dto.getCategoryCode() != null && !dto.getCategoryCode().isBlank()) {
            category = categoryRepository.findByCodeIgnoreCase(dto.getCategoryCode().trim())
                    .orElseGet(() -> categoryRepository.findByCodeIgnoreCase("OTHER").orElse(null));
        } else {
            category = categoryRepository.findByCodeIgnoreCase(classification.getSuggestedCategoryCode())
                    .orElseGet(() -> categoryRepository.findByCodeIgnoreCase("OTHER").orElse(null));
        }

        if (category == null) {
            category = categoryRepository.findAll().stream().findFirst()
                    .orElseThrow(() -> new ResourceNotFoundException("No complaint category found in system"));
        }

        // Resolve Department
        Department assignedDept = category.getDefaultDepartment();
        if (assignedDept == null && classification.getSuggestedDepartmentCode() != null) {
            assignedDept = departmentRepository.findByCodeIgnoreCase(classification.getSuggestedDepartmentCode()).orElse(null);
        }

        // Resolve Priority
        Priority priority = (dto.getPriority() != null)
                ? dto.getPriority()
                : classification.getSuggestedPriority();

        // Calculate SLA due date
        Instant dueAt = slaService.calculateDueDate(priority);
        String complaintNumber = sequenceGeneratorService.nextComplaintNumber();

        Complaint complaint = Complaint.builder()
                .complaintNumber(complaintNumber)
                .title(dto.getTitle().trim())
                .description(dto.getDescription().trim())
                .category(category)
                .location(dto.getLocation().trim())
                .priority(priority)
                .status(ComplaintStatus.SUBMITTED)
                .reporter(reporter)
                .assignedDepartment(assignedDept)
                .dueAt(dueAt)
                .slaStatus(SlaStatus.WITHIN_SLA)
                .build();

        Complaint saved = complaintRepository.save(complaint);

        // Record initial timeline
        recordTimeline(saved, "COMPLAINT_CREATED", null, ComplaintStatus.SUBMITTED, reporter,
                "Complaint filed and auto-classified as " + category.getName());

        // Find potential duplicates
        List<DuplicateComplaintDetectionService.DuplicateSuggestion> duplicateSuggestions =
                duplicateDetectionService.findPotentialDuplicates(category.getId(), dto.getLocation(), dto.getTitle());

        auditLogService.recordAction(currentUser.getEmail(), "CREATE_COMPLAINT", "COMPLAINT",
                saved.getId().toString(), null, "Created complaint " + complaintNumber, null);

        log.info("Created Complaint {} by reporter {}", complaintNumber, reporter.getEmail());

        ComplaintDto.Response response = ComplaintDto.Response.fromEntity(saved);
        response.setSmartClassification(classification);
        response.setDuplicateSuggestions(duplicateSuggestions);
        return response;
    }

    @Transactional
    public ComplaintDto.Response assignComplaint(Long id, ComplaintDto.AssignRequest dto, UserPrincipal currentUser) {
        Complaint complaint = getComplaintEntity(id);
        User actor = userRepository.findById(currentUser.getId()).orElse(null);

        if (dto.getDepartmentId() != null) {
            Department dept = departmentRepository.findById(dto.getDepartmentId())
                    .orElseThrow(() -> new ResourceNotFoundException("Department", "id", dto.getDepartmentId()));
            complaint.setAssignedDepartment(dept);
        }

        if (dto.getStaffId() != null) {
            User staff = userRepository.findById(dto.getStaffId())
                    .orElseThrow(() -> new ResourceNotFoundException("User", "id", dto.getStaffId()));
            complaint.setAssignedStaff(staff);
        }

        ComplaintStatus fromStatus = complaint.getStatus();
        if (fromStatus == ComplaintStatus.SUBMITTED) {
            complaint.setStatus(ComplaintStatus.ASSIGNED);
        }

        Complaint updated = complaintRepository.save(complaint);
        String note = (dto.getRemarks() != null) ? dto.getRemarks() : "Assigned to staff";
        recordTimeline(updated, "COMPLAINT_ASSIGNED", fromStatus, updated.getStatus(), actor, note);

        notificationService.sendNotification(updated.getReporter(), com.campusos.notification.model.NotificationType.COMPLAINT_ASSIGNED,
                "Complaint assigned", "Your complaint " + updated.getComplaintNumber() + " has been assigned.", "COMPLAINT", id.toString());

        auditLogService.recordAction(currentUser.getEmail(), "ASSIGN_COMPLAINT", "COMPLAINT",
                id.toString(), fromStatus.name(), updated.getStatus().name(), null);

        return ComplaintDto.Response.fromEntity(updated);
    }

    @Transactional
    public ComplaintDto.Response updateStatus(Long id, ComplaintDto.StatusUpdateRequest dto, UserPrincipal currentUser) {
        Complaint complaint = getComplaintEntity(id);
        User actor = userRepository.findById(currentUser.getId()).orElse(null);

        ComplaintStatus currentStatus = complaint.getStatus();
        ComplaintStatus nextStatus = dto.getStatus();

        validateTransition(currentStatus, nextStatus);

        complaint.setStatus(nextStatus);

        if (nextStatus == ComplaintStatus.RESOLVED) {
            complaint.setResolvedAt(Instant.now());
            complaint.setSlaStatus(SlaStatus.RESOLVED);
            if (dto.getNote() != null) {
                complaint.setResolutionNote(dto.getNote());
            }
        } else if (nextStatus == ComplaintStatus.CLOSED) {
            if (complaint.getResolvedAt() == null) {
                complaint.setResolvedAt(Instant.now());
            }
        }

        Complaint updated = complaintRepository.save(complaint);
        recordTimeline(updated, "STATUS_UPDATED", currentStatus, nextStatus, actor, dto.getNote());

        notificationService.sendNotification(updated.getReporter(), com.campusos.notification.model.NotificationType.COMPLAINT_UPDATED,
                "Complaint updated", "Your complaint " + updated.getComplaintNumber() + " is now " + nextStatus + ".", "COMPLAINT", id.toString());

        auditLogService.recordAction(currentUser.getEmail(), "UPDATE_COMPLAINT_STATUS", "COMPLAINT",
                id.toString(), currentStatus.name(), nextStatus.name(), null);

        return ComplaintDto.Response.fromEntity(updated);
    }

    @Transactional
    public ComplaintDto.Response reopenComplaint(Long id, ComplaintDto.ReopenRequest dto, UserPrincipal currentUser) {
        Complaint complaint = getComplaintEntity(id);
        validateComplaintAccess(complaint, currentUser);

        if (complaint.getStatus() != ComplaintStatus.RESOLVED) {
            throw new BadRequestException("Only RESOLVED complaints can be reopened");
        }

        User actor = userRepository.findById(currentUser.getId()).orElse(null);
        ComplaintStatus fromStatus = complaint.getStatus();

        complaint.setStatus(ComplaintStatus.REOPENED);
        complaint.setReopenReason(dto.getReason().trim());
        complaint.setResolvedAt(null);
        complaint.setSlaStatus(SlaStatus.WITHIN_SLA);
        // Recalculate SLA due date for reopened issue
        complaint.setDueAt(slaService.calculateDueDate(complaint.getPriority()));

        Complaint updated = complaintRepository.save(complaint);
        recordTimeline(updated, "COMPLAINT_REOPENED", fromStatus, ComplaintStatus.REOPENED, actor, dto.getReason());

        auditLogService.recordAction(currentUser.getEmail(), "REOPEN_COMPLAINT", "COMPLAINT",
                id.toString(), fromStatus.name(), ComplaintStatus.REOPENED.name(), null);

        return ComplaintDto.Response.fromEntity(updated);
    }

    @Transactional
    public ComplaintDto.CommentResponse addComment(Long id, ComplaintDto.CommentRequest dto, UserPrincipal currentUser) {
        Complaint complaint = getComplaintEntity(id);
        validateComplaintAccess(complaint, currentUser);

        User author = userRepository.findById(currentUser.getId())
                .orElseThrow(() -> new ResourceNotFoundException("User", "id", currentUser.getId()));

        boolean isInternal = dto.isInternal() && !isStudent(currentUser);

        ComplaintComment comment = ComplaintComment.builder()
                .complaint(complaint)
                .author(author)
                .comment(dto.getComment().trim())
                .isInternal(isInternal)
                .createdAt(Instant.now())
                .build();

        ComplaintComment saved = commentRepository.save(comment);
        recordTimeline(complaint, "COMMENT_ADDED", complaint.getStatus(), complaint.getStatus(), author,
                isInternal ? "Internal staff note added" : "Public comment posted");

        return ComplaintDto.CommentResponse.fromEntity(saved);
    }

    private void validateTransition(ComplaintStatus current, ComplaintStatus target) {
        if (current == target) return;

        boolean allowed = switch (current) {
            case SUBMITTED -> target == ComplaintStatus.ASSIGNED || target == ComplaintStatus.IN_PROGRESS
                    || target == ComplaintStatus.REJECTED || target == ComplaintStatus.CANCELLED;
            case ASSIGNED -> target == ComplaintStatus.IN_PROGRESS || target == ComplaintStatus.RESOLVED
                    || target == ComplaintStatus.REJECTED || target == ComplaintStatus.CANCELLED;
            case IN_PROGRESS -> target == ComplaintStatus.RESOLVED || target == ComplaintStatus.ASSIGNED
                    || target == ComplaintStatus.CANCELLED;
            case RESOLVED -> target == ComplaintStatus.CLOSED || target == ComplaintStatus.REOPENED;
            case REOPENED -> target == ComplaintStatus.IN_PROGRESS || target == ComplaintStatus.RESOLVED
                    || target == ComplaintStatus.CLOSED;
            case CLOSED, REJECTED, CANCELLED -> false;
        };

        if (!allowed) {
            throw new BadRequestException(String.format("Invalid complaint status transition from %s to %s", current, target));
        }
    }

    private void recordTimeline(Complaint c, String action, ComplaintStatus from, ComplaintStatus to, User actor, String notes) {
        ComplaintTimeline timeline = ComplaintTimeline.builder()
                .complaint(c)
                .action(action)
                .fromStatus(from)
                .toStatus(to)
                .actor(actor)
                .notes(notes)
                .createdAt(Instant.now())
                .build();
        timelineRepository.save(timeline);
    }

    private Complaint getComplaintEntity(Long id) {
        return complaintRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Complaint", "id", id));
    }

    private void validateComplaintAccess(Complaint complaint, UserPrincipal currentUser) {
        if (isStudent(currentUser) && !complaint.getReporter().getId().equals(currentUser.getId())) {
            throw new ForbiddenException("You are not authorized to access this complaint");
        }
    }

    private boolean isStudent(UserPrincipal user) {
        return user.getRole().equals(RoleType.STUDENT.name());
    }
}
