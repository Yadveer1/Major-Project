import { apiClient } from './client';
import { ApiResponse, PageResponse } from '@/types/common';
import {
  DashboardMetrics,
  ComplaintAnalytics,
} from '@/types/analytics';
import { AuditLogResponse } from '@/types/department';

export const analyticsApi = {
  getDashboardSummary: async (): Promise<ApiResponse<DashboardMetrics>> => {
    const res = await apiClient.get<ApiResponse<DashboardMetrics>>('/analytics/dashboard');
    return res.data;
  },

  getComplaintAnalytics: async (): Promise<ApiResponse<ComplaintAnalytics>> => {
    const res = await apiClient.get<ApiResponse<ComplaintAnalytics>>('/analytics/complaints');
    return res.data;
  },

  getAuditLogs: async (page = 0, size = 20): Promise<ApiResponse<PageResponse<AuditLogResponse>>> => {
    const res = await apiClient.get<ApiResponse<PageResponse<AuditLogResponse>>>('/audit-logs', {
      params: { page, size },
    });
    return res.data;
  },
};
