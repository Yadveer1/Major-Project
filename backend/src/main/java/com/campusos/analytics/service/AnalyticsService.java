package com.campusos.analytics.service;

import com.campusos.analytics.dto.AnalyticsDto;
import com.campusos.booking.model.BookingStatus;
import com.campusos.booking.repository.FacilityBookingRepository;
import com.campusos.certificate.repository.CertificateRepository;
import com.campusos.complaint.model.Complaint;
import com.campusos.complaint.model.ComplaintStatus;
import com.campusos.complaint.repository.ComplaintRepository;
import com.campusos.event.model.EventStatus;
import com.campusos.event.repository.EventAttendanceRepository;
import com.campusos.event.repository.EventRegistrationRepository;
import com.campusos.event.repository.EventRepository;
import com.campusos.facility.repository.FacilityRepository;
import com.campusos.service_request.repository.ServiceRequestRepository;
import com.campusos.sla.model.SlaStatus;
import com.campusos.user.model.RoleType;
import com.campusos.user.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.cache.annotation.Cacheable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Duration;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Slf4j
@Service
@RequiredArgsConstructor
public class AnalyticsService {

    private final ComplaintRepository complaintRepository;
    private final EventRepository eventRepository;
    private final EventRegistrationRepository registrationRepository;
    private final EventAttendanceRepository attendanceRepository;
    private final FacilityRepository facilityRepository;
    private final FacilityBookingRepository bookingRepository;
    private final ServiceRequestRepository serviceRequestRepository;
    private final CertificateRepository certificateRepository;
    private final UserRepository userRepository;

    @Transactional(readOnly = true)
    @Cacheable(value = "analytics", key = "'complaint_stats'")
    public AnalyticsDto.ComplaintStats getComplaintStats() {
        List<Complaint> allComplaints = complaintRepository.findAll();

        long total = allComplaints.size();
        long open = allComplaints.stream().filter(c -> c.getStatus() == ComplaintStatus.SUBMITTED || c.getStatus() == ComplaintStatus.ASSIGNED).count();
        long inProgress = allComplaints.stream().filter(c -> c.getStatus() == ComplaintStatus.IN_PROGRESS).count();
        long resolved = allComplaints.stream().filter(c -> c.getStatus() == ComplaintStatus.RESOLVED).count();
        long closed = allComplaints.stream().filter(c -> c.getStatus() == ComplaintStatus.CLOSED).count();
        long breached = allComplaints.stream().filter(c -> c.getSlaStatus() == SlaStatus.BREACHED).count();

        // Calculate average resolution hours for resolved complaints
        double avgHours = allComplaints.stream()
                .filter(c -> c.getResolvedAt() != null && c.getCreatedAt() != null)
                .mapToLong(c -> Duration.between(c.getCreatedAt(), c.getResolvedAt()).toHours())
                .average()
                .orElse(0.0);

        Map<String, Long> countByCategory = allComplaints.stream()
                .filter(c -> c.getCategory() != null)
                .collect(Collectors.groupingBy(c -> c.getCategory().getName(), Collectors.counting()));

        Map<String, Long> countByPriority = allComplaints.stream()
                .collect(Collectors.groupingBy(c -> c.getPriority().name(), Collectors.counting()));

        Map<String, Long> countByDept = allComplaints.stream()
                .filter(c -> c.getAssignedDepartment() != null)
                .collect(Collectors.groupingBy(c -> c.getAssignedDepartment().getName(), Collectors.counting()));

        return AnalyticsDto.ComplaintStats.builder()
                .totalComplaints(total)
                .openComplaints(open)
                .inProgressComplaints(inProgress)
                .resolvedComplaints(resolved)
                .closedComplaints(closed)
                .breachedSlaCount(breached)
                .avgResolutionHours(Math.round(avgHours * 10.0) / 10.0)
                .countByCategory(countByCategory)
                .countByPriority(countByPriority)
                .countByDepartment(countByDept)
                .build();
    }

    @Transactional(readOnly = true)
    @Cacheable(value = "analytics", key = "'event_stats'")
    public AnalyticsDto.EventStats getEventStats() {
        long totalEvents = eventRepository.count();
        long upcoming = eventRepository.countByStatus(EventStatus.PUBLISHED) + eventRepository.countByStatus(EventStatus.APPROVED);
        long totalRegistrations = registrationRepository.count();
        long totalAttendees = attendanceRepository.count();

        double participationRate = (totalRegistrations > 0)
                ? ((double) totalAttendees / totalRegistrations) * 100.0
                : 0.0;

        return AnalyticsDto.EventStats.builder()
                .totalEvents(totalEvents)
                .upcomingEvents(upcoming)
                .totalRegistrations(totalRegistrations)
                .totalAttendees(totalAttendees)
                .participationRatePercent(Math.round(participationRate * 10.0) / 10.0)
                .build();
    }

    @Transactional(readOnly = true)
    @Cacheable(value = "analytics", key = "'facility_stats'")
    public AnalyticsDto.FacilityStats getFacilityStats() {
        long totalFacilities = facilityRepository.count();
        long totalBookings = bookingRepository.count();
        long pending = bookingRepository.countByStatus(BookingStatus.PENDING);
        long approved = bookingRepository.countByStatus(BookingStatus.APPROVED);

        Map<String, Long> byFacility = bookingRepository.findAll().stream()
                .filter(b -> b.getFacility() != null)
                .collect(Collectors.groupingBy(b -> b.getFacility().getName(), Collectors.counting()));

        return AnalyticsDto.FacilityStats.builder()
                .totalFacilities(totalFacilities)
                .totalBookings(totalBookings)
                .pendingBookings(pending)
                .approvedBookings(approved)
                .bookingsByFacility(byFacility)
                .build();
    }

    @Transactional(readOnly = true)
    @Cacheable(value = "analytics", key = "'dashboard_summary'")
    public AnalyticsDto.DashboardSummary getDashboardSummary() {
        long totalUsers = userRepository.count();
        long totalStudents = userRepository.findAllByRoleName(RoleType.STUDENT).size();
        long totalFaculty = userRepository.findAllByRoleName(RoleType.FACULTY).size();
        long totalStaff = userRepository.findAllByRoleName(RoleType.STAFF).size();

        long activeComplaints = complaintRepository.countByStatusIn(List.of(
                ComplaintStatus.SUBMITTED, ComplaintStatus.ASSIGNED, ComplaintStatus.IN_PROGRESS, ComplaintStatus.REOPENED));
        long breachedSla = complaintRepository.countBySlaStatus(SlaStatus.BREACHED);

        long pendingRequests = serviceRequestRepository.count();
        long upcomingEvents = eventRepository.countByStatus(EventStatus.PUBLISHED) + eventRepository.countByStatus(EventStatus.APPROVED);
        long todayBookings = bookingRepository.countByStatus(BookingStatus.APPROVED);
        long issuedCertificates = certificateRepository.count();

        return AnalyticsDto.DashboardSummary.builder()
                .totalUsers(totalUsers)
                .totalStudents(totalStudents)
                .totalFaculty(totalFaculty)
                .totalStaff(totalStaff)
                .activeComplaints(activeComplaints)
                .breachedSlaComplaints(breachedSla)
                .pendingServiceRequests(pendingRequests)
                .upcomingEvents(upcomingEvents)
                .todayBookings(todayBookings)
                .issuedCertificates(issuedCertificates)
                .complaintMetrics(getComplaintStats())
                .eventMetrics(getEventStats())
                .facilityMetrics(getFacilityStats())
                .build();
    }
}
