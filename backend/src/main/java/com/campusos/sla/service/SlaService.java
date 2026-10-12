package com.campusos.sla.service;

import com.campusos.audit.service.AuditLogService;
import com.campusos.common.enums.Priority;
import com.campusos.complaint.model.Complaint;
import com.campusos.complaint.model.ComplaintStatus;
import com.campusos.complaint.model.ComplaintTimeline;
import com.campusos.complaint.repository.ComplaintRepository;
import com.campusos.complaint.repository.ComplaintTimelineRepository;
import com.campusos.sla.model.Escalation;
import com.campusos.sla.model.EscalationRule;
import com.campusos.sla.model.SlaPolicy;
import com.campusos.sla.model.SlaStatus;
import com.campusos.sla.repository.EscalationRepository;
import com.campusos.sla.repository.EscalationRuleRepository;
import com.campusos.sla.repository.SlaPolicyRepository;
import com.campusos.user.model.RoleType;
import com.campusos.user.model.User;
import com.campusos.user.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.List;

@Slf4j
@Service
@RequiredArgsConstructor
public class SlaService {

    private final SlaPolicyRepository slaPolicyRepository;
    private final EscalationRuleRepository escalationRuleRepository;
    private final EscalationRepository escalationRepository;
    private final ComplaintRepository complaintRepository;
    private final ComplaintTimelineRepository timelineRepository;
    private final UserRepository userRepository;
    private final AuditLogService auditLogService;

    public Instant calculateDueDate(Priority priority) {
        int targetHours = slaPolicyRepository.findByPriority(priority)
                .map(SlaPolicy::getTargetResolutionHours)
                .orElseGet(() -> switch (priority) {
                    case CRITICAL -> 4;
                    case HIGH -> 24;
                    case MEDIUM -> 48;
                    case LOW -> 72;
                });

        return Instant.now().plus(targetHours, ChronoUnit.HOURS);
    }

    public SlaStatus evaluateCurrentStatus(Complaint complaint) {
        if (complaint.getResolvedAt() != null) {
            return SlaStatus.RESOLVED;
        }
        if (complaint.getDueAt() == null) {
            return SlaStatus.WITHIN_SLA;
        }

        Instant now = Instant.now();
        if (now.isAfter(complaint.getDueAt())) {
            return SlaStatus.BREACHED;
        }

        // Check if at risk (e.g. 75% elapsed)
        long totalDurationMs = complaint.getDueAt().toEpochMilli() - complaint.getCreatedAt().toEpochMilli();
        long elapsedMs = now.toEpochMilli() - complaint.getCreatedAt().toEpochMilli();
        if (totalDurationMs > 0 && ((double) elapsedMs / totalDurationMs) >= 0.75) {
            return SlaStatus.AT_RISK;
        }

        return SlaStatus.WITHIN_SLA;
    }

    /**
     * Periodic scheduled background job checking for SLA breaches and executing
     * automatic hierarchical escalation (Staff -> Coordinator -> HOD -> Admin).
     */
    @Scheduled(initialDelay = 60000, fixedRate = 60000) // Runs every minute after 1 min initial delay
    @Transactional
    public void monitorSlaAndTriggerEscalations() {
        Instant now = Instant.now();
        List<ComplaintStatus> activeStatuses = List.of(
                ComplaintStatus.SUBMITTED,
                ComplaintStatus.ASSIGNED,
                ComplaintStatus.IN_PROGRESS,
                ComplaintStatus.REOPENED
        );

        List<Complaint> overdueComplaints = complaintRepository
                .findAllByStatusInAndDueAtBeforeAndSlaStatusNot(activeStatuses, now, SlaStatus.BREACHED);

        for (Complaint complaint : overdueComplaints) {
            try {
                processBreachedComplaint(complaint);
            } catch (Exception ex) {
                log.error("Error processing SLA breach for complaint {}: {}", complaint.getComplaintNumber(), ex.getMessage());
            }
        }
    }

    private void processBreachedComplaint(Complaint complaint) {
        // Mark SLA Breached
        complaint.setSlaStatus(SlaStatus.BREACHED);
        complaintRepository.save(complaint);

        // Determine next escalation level
        int currentLevel = escalationRepository.findTopByComplaintIdOrderByLevelDesc(complaint.getId())
                .map(Escalation::getLevel)
                .orElse(0);

        int nextLevel = currentLevel + 1;

        // Idempotency: verify this level hasn't already been triggered
        if (escalationRepository.existsByComplaintIdAndLevel(complaint.getId(), nextLevel)) {
            return;
        }

        // Determine target role by level
        RoleType targetRole = switch (nextLevel) {
            case 1 -> RoleType.STAFF;
            case 2 -> RoleType.HOD;
            default -> RoleType.ADMIN;
        };

        // Find assigned user if possible
        User targetUser = null;
        if (targetRole == RoleType.HOD && complaint.getAssignedDepartment() != null) {
            List<User> hods = userRepository.findAllByDepartmentIdAndRoleName(
                    complaint.getAssignedDepartment().getId(), RoleType.HOD);
            if (!hods.isEmpty()) {
                targetUser = hods.get(0);
            }
        }

        Escalation escalation = Escalation.builder()
                .complaintId(complaint.getId())
                .level(nextLevel)
                .escalatedToRole(targetRole)
                .escalatedToUser(targetUser)
                .reason(String.format("Automatic SLA breach escalation (Level %d) - Resolution overdue by deadline %s",
                        nextLevel, complaint.getDueAt()))
                .escalatedAt(Instant.now())
                .build();

        escalationRepository.save(escalation);

        // Record timeline entry
        ComplaintTimeline timeline = ComplaintTimeline.builder()
                .complaint(complaint)
                .action("SLA_BREACHED_ESCALATED")
                .fromStatus(complaint.getStatus())
                .toStatus(complaint.getStatus())
                .actor(null)
                .notes(String.format("SLA breached! Automatically escalated to %s (Level %d)", targetRole, nextLevel))
                .createdAt(Instant.now())
                .build();
        timelineRepository.save(timeline);

        auditLogService.recordAction("SYSTEM_SCHEDULER", "SLA_BREACH_ESCALATION", "COMPLAINT",
                complaint.getId().toString(), null, "Escalated to " + targetRole + " Level " + nextLevel, null);

        log.warn("Complaint {} breached SLA! Escalated to {} (Level {})",
                complaint.getComplaintNumber(), targetRole, nextLevel);
    }
}
