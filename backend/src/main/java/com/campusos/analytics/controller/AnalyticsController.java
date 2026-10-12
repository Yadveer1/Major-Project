package com.campusos.analytics.controller;

import com.campusos.analytics.dto.AnalyticsDto;
import com.campusos.analytics.service.AnalyticsService;
import com.campusos.common.response.ApiResponse;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/analytics")
@RequiredArgsConstructor
@Tag(name = "Analytics", description = "Operational dashboards, SLA metrics, event engagement, and facility utilization")
@SecurityRequirement(name = "Bearer Authentication")
public class AnalyticsController {

    private final AnalyticsService analyticsService;

    @GetMapping("/dashboard")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'ADMIN', 'HOD')")
    @Operation(summary = "Get executive dashboard metrics", description = "Aggregated high-level overview of campus operations, tickets, and engagement")
    public ResponseEntity<ApiResponse<AnalyticsDto.DashboardSummary>> getDashboardSummary() {
        AnalyticsDto.DashboardSummary summary = analyticsService.getDashboardSummary();
        return ResponseEntity.ok(ApiResponse.success(summary));
    }

    @GetMapping("/complaints")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'ADMIN', 'HOD', 'STAFF')")
    @Operation(summary = "Get complaint and SLA analytics", description = "Breakdown by category, department, priority, and resolution averages")
    public ResponseEntity<ApiResponse<AnalyticsDto.ComplaintStats>> getComplaintStats() {
        AnalyticsDto.ComplaintStats stats = analyticsService.getComplaintStats();
        return ResponseEntity.ok(ApiResponse.success(stats));
    }

    @GetMapping("/events")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'ADMIN', 'HOD', 'FACULTY', 'CLUB_COORDINATOR')")
    @Operation(summary = "Get event engagement metrics", description = "Total events, registration counts, attendance, and conversion rates")
    public ResponseEntity<ApiResponse<AnalyticsDto.EventStats>> getEventStats() {
        AnalyticsDto.EventStats stats = analyticsService.getEventStats();
        return ResponseEntity.ok(ApiResponse.success(stats));
    }

    @GetMapping("/facilities")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'ADMIN', 'HOD')")
    @Operation(summary = "Get facility utilization analytics", description = "Facility booking volumes, approval rates, and most-used venues")
    public ResponseEntity<ApiResponse<AnalyticsDto.FacilityStats>> getFacilityStats() {
        AnalyticsDto.FacilityStats stats = analyticsService.getFacilityStats();
        return ResponseEntity.ok(ApiResponse.success(stats));
    }
}
