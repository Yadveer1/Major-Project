import { apiClient } from './client';
import { ApiResponse, PageResponse } from '@/types/common';
import { UserSummary, RoleType, UserStatus, PasswordChangeRequest } from '@/types/auth';

export interface UserSearchParams {
  query?: string;
  role?: RoleType;
  departmentId?: number;
  status?: UserStatus;
  page?: number;
  size?: number;
}

export const userApi = {
  searchUsers: async (params: UserSearchParams = {}): Promise<ApiResponse<PageResponse<UserSummary>>> => {
    const res = await apiClient.get<ApiResponse<PageResponse<UserSummary>>>('/users', {
      params,
    });
    return res.data;
  },

  getUserById: async (id: number | string): Promise<ApiResponse<UserSummary>> => {
    const res = await apiClient.get<ApiResponse<UserSummary>>(`/users/${id}`);
    return res.data;
  },

  updateUserProfile: async (id: number | string, data: Partial<UserSummary>): Promise<ApiResponse<UserSummary>> => {
    const res = await apiClient.put<ApiResponse<UserSummary>>(`/users/${id}`, data);
    return res.data;
  },

  updateUserStatus: async (id: number | string, status: UserStatus): Promise<ApiResponse<UserSummary>> => {
    const res = await apiClient.patch<ApiResponse<UserSummary>>(`/users/${id}/status`, { status });
    return res.data;
  },

  updateUserRole: async (id: number | string, role: RoleType, departmentId?: number): Promise<ApiResponse<UserSummary>> => {
    const res = await apiClient.patch<ApiResponse<UserSummary>>(`/users/${id}/role`, { role, departmentId });
    return res.data;
  },

  changePassword: async (id: number | string, payload: PasswordChangeRequest): Promise<ApiResponse<void>> => {
    const res = await apiClient.post<ApiResponse<void>>(`/users/${id}/change-password`, { currentPassword: payload.oldPassword, newPassword: payload.newPassword });
    return res.data;
  },
};
