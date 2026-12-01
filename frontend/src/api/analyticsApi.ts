import { apiClient } from './client';
import { ApiResponse, PageResponse } from '@/types/common';
import {
  DashboardMetrics,
  ComplaintAnalytics,
} from '@/types/analytics';
import { AuditLogResponse } from '@/types/department';

export const analyticsApi = {
  getDashboardSummary: async (): Promise<ApiResponse<DashboardMetrics>> => {
    const res = await apiClient.get<ApiResponse<DashboardMetrics & { activeComplaints: number; breachedSlaComplaints: number; pendingServiceRequests: number }>>('/analytics/dashboard');
    return { ...res.data, data: { ...res.data.data, openComplaints: res.data.data.activeComplaints, overdueComplaints: res.data.data.breachedSlaComplaints, pendingRequests: res.data.data.pendingServiceRequests } };
  },

  getComplaintAnalytics: async (): Promise<ApiResponse<ComplaintAnalytics>> => {
    const res = await apiClient.get<ApiResponse<{ resolvedComplaints: number; avgResolutionHours: number; countByDepartment: Record<string, number>; countByCategory: Record<string, number>; countByPriority: Record<string, number> }>>('/analytics/complaints');
    const stats = res.data.data;
    return { ...res.data, data: {
      byDepartment: Object.entries(stats.countByDepartment || {}).map(([departmentName, count]) => ({ departmentName, count })),
      byCategory: Object.entries(stats.countByCategory || {}).map(([categoryName, count]) => ({ categoryName, count })),
      byPriority: Object.entries(stats.countByPriority || {}).map(([priority, count]) => ({ priority, count })),
      byStatus: [], monthlyTrend: [],
      averageResolutionHours: stats.avgResolutionHours,
      resolvedComplaints: stats.resolvedComplaints,
    } };
  },

  getAuditLogs: async (page = 0, size = 20): Promise<ApiResponse<PageResponse<AuditLogResponse>>> => {
    const res = await apiClient.get<ApiResponse<PageResponse<AuditLogResponse>>>('/audit-logs', {
      params: { page, size },
    });
    return res.data;
  },
};
