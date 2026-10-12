package com.campusos.analytics.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.io.Serializable;
import java.util.Map;

public class AnalyticsDto {

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class ComplaintStats implements Serializable {
        private long totalComplaints;
        private long openComplaints;
        private long inProgressComplaints;
        private long resolvedComplaints;
        private long closedComplaints;
        private long breachedSlaCount;
        private double avgResolutionHours;
        private Map<String, Long> countByCategory;
        private Map<String, Long> countByPriority;
        private Map<String, Long> countByDepartment;
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class EventStats implements Serializable {
        private long totalEvents;
        private long upcomingEvents;
        private long totalRegistrations;
        private long totalAttendees;
        private double participationRatePercent;
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class FacilityStats implements Serializable {
        private long totalFacilities;
        private long totalBookings;
        private long pendingBookings;
        private long approvedBookings;
        private Map<String, Long> bookingsByFacility;
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class DashboardSummary implements Serializable {
        private long totalUsers;
        private long totalStudents;
        private long totalFaculty;
        private long totalStaff;
        private long activeComplaints;
        private long breachedSlaComplaints;
        private long pendingServiceRequests;
        private long upcomingEvents;
        private long todayBookings;
        private long issuedCertificates;
        private ComplaintStats complaintMetrics;
        private EventStats eventMetrics;
        private FacilityStats facilityMetrics;
    }
}
