package com.campusos.sla;

import com.campusos.audit.service.AuditLogService;
import com.campusos.common.enums.Priority;
import com.campusos.complaint.model.Complaint;
import com.campusos.complaint.repository.ComplaintRepository;
import com.campusos.complaint.repository.ComplaintTimelineRepository;
import com.campusos.sla.model.SlaPolicy;
import com.campusos.sla.model.SlaStatus;
import com.campusos.sla.repository.EscalationRepository;
import com.campusos.sla.repository.EscalationRuleRepository;
import com.campusos.sla.repository.SlaPolicyRepository;
import com.campusos.sla.service.SlaService;
import com.campusos.user.repository.UserRepository;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
@DisplayName("Unit Tests - SlaService")
class SlaServiceTest {

    @Mock
    private SlaPolicyRepository slaPolicyRepository;
    @Mock
    private EscalationRuleRepository escalationRuleRepository;
    @Mock
    private EscalationRepository escalationRepository;
    @Mock
    private ComplaintRepository complaintRepository;
    @Mock
    private ComplaintTimelineRepository timelineRepository;
    @Mock
    private UserRepository userRepository;
    @Mock
    private AuditLogService auditLogService;

    @InjectMocks
    private SlaService slaService;

    @Test
    @DisplayName("Should calculate due date based on SLA policy repository")
    void testCalculateDueDateFromPolicy() {
        SlaPolicy criticalPolicy = SlaPolicy.builder()
                .priority(Priority.CRITICAL)
                .targetResolutionHours(4)
                .build();

        when(slaPolicyRepository.findByPriority(Priority.CRITICAL)).thenReturn(Optional.of(criticalPolicy));

        Instant before = Instant.now().plus(4, ChronoUnit.HOURS).minusSeconds(5);
        Instant calculatedDue = slaService.calculateDueDate(Priority.CRITICAL);
        Instant after = Instant.now().plus(4, ChronoUnit.HOURS).plusSeconds(5);

        assertTrue(calculatedDue.isAfter(before) && calculatedDue.isBefore(after));
    }

    @Test
    @DisplayName("Should detect BREACHED status when past due date")
    void testEvaluateBreachedStatus() {
        Instant pastDue = Instant.now().minus(2, ChronoUnit.HOURS);
        Complaint complaint = Complaint.builder()
                .dueAt(pastDue)
                .resolvedAt(null)
                .build();
        complaint.setCreatedAt(Instant.now().minus(26, ChronoUnit.HOURS));

        SlaStatus status = slaService.evaluateCurrentStatus(complaint);
        assertEquals(SlaStatus.BREACHED, status);
    }

    @Test
    @DisplayName("Should detect AT_RISK status when 75% or more of SLA time has elapsed")
    void testEvaluateAtRiskStatus() {
        Instant created = Instant.now().minus(80, ChronoUnit.MINUTES);
        Instant due = Instant.now().plus(20, ChronoUnit.MINUTES); // Total 100 mins, 80 elapsed = 80%

        Complaint complaint = Complaint.builder()
                .dueAt(due)
                .resolvedAt(null)
                .build();
        complaint.setCreatedAt(created);

        SlaStatus status = slaService.evaluateCurrentStatus(complaint);
        assertEquals(SlaStatus.AT_RISK, status);
    }

    @Test
    @DisplayName("Should detect WITHIN_SLA status when well ahead of deadline")
    void testEvaluateWithinSlaStatus() {
        Instant created = Instant.now().minus(10, ChronoUnit.MINUTES);
        Instant due = Instant.now().plus(90, ChronoUnit.MINUTES); // 10% elapsed

        Complaint complaint = Complaint.builder()
                .dueAt(due)
                .resolvedAt(null)
                .build();
        complaint.setCreatedAt(created);

        SlaStatus status = slaService.evaluateCurrentStatus(complaint);
        assertEquals(SlaStatus.WITHIN_SLA, status);
    }

    @Test
    @DisplayName("Should detect RESOLVED status when resolvedAt is present")
    void testEvaluateResolvedStatus() {
        Complaint complaint = Complaint.builder()
                .dueAt(Instant.now().plus(1, ChronoUnit.DAYS))
                .resolvedAt(Instant.now())
                .build();
        complaint.setCreatedAt(Instant.now().minus(2, ChronoUnit.DAYS));

        SlaStatus status = slaService.evaluateCurrentStatus(complaint);
        assertEquals(SlaStatus.RESOLVED, status);
    }
}
