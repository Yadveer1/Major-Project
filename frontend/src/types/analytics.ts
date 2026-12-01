export interface DashboardMetrics {
  totalUsers: number;
  openComplaints: number;
  overdueComplaints: number;
  pendingRequests: number;
  upcomingEvents: number;
  activeClubs: number;
  facilityUtilizationRate: number;
}

export interface ComplaintAnalytics {
  byDepartment: { departmentName: string; count: number }[];
  byCategory: { categoryName: string; count: number }[];
  byPriority: { priority: string; count: number }[];
  byStatus: { status: string; count: number }[];
  monthlyTrend: { month: string; count: number; resolvedCount: number }[];
  slaCompliancePercentage?: number;
  averageResolutionHours: number;
  resolvedComplaints: number;
}

export interface EventAnalytics {
  registrationTrends: { eventTitle: string; registrations: number; capacity: number }[];
  attendanceRate: number;
}

export interface FacilityAnalytics {
  utilizationByFacility: { facilityName: string; bookingHours: number }[];
}
