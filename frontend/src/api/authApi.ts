import { apiClient } from './client';
import { ApiResponse } from '@/types/common';
import {
  AuthResponse,
  LoginRequest,
  RegisterRequest,
  UserSummary,
} from '@/types/auth';

export const authApi = {
  login: async (credentials: LoginRequest): Promise<ApiResponse<AuthResponse>> => {
    const res = await apiClient.post<ApiResponse<AuthResponse>>('/auth/login', credentials);
    return res.data;
  },

  register: async (payload: RegisterRequest): Promise<ApiResponse<AuthResponse>> => {
    const res = await apiClient.post<ApiResponse<AuthResponse>>('/auth/register', payload);
    return res.data;
  },

  getMe: async (): Promise<ApiResponse<UserSummary>> => {
    type UserDetail = UserSummary & { department?: { id: number; name: string }; studentProfile?: { rollNumber?: string; batch?: string; semester?: number; section?: string }; facultyProfile?: { employeeId?: string; designation?: string }; staffProfile?: { employeeId?: string; designation?: string } };
    const res = await apiClient.get<ApiResponse<UserDetail>>('/auth/me');
    const user = res.data.data;
    return { ...res.data, data: { ...user, departmentId: user.department?.id, departmentName: user.department?.name, ...user.studentProfile, ...user.facultyProfile, ...user.staffProfile } };
  },

  logout: async (refreshToken?: string): Promise<ApiResponse<void>> => {
    const res = await apiClient.post<ApiResponse<void>>('/auth/logout', { refreshToken });
    return res.data;
  },

  refreshToken: async (refreshToken: string): Promise<ApiResponse<AuthResponse>> => {
    const res = await apiClient.post<ApiResponse<AuthResponse>>('/auth/refresh', { refreshToken });
    return res.data;
  },

  forgotPassword: async (email: string) => {
    await apiClient.post('/auth/forgot-password', { email });
  },

  resetPassword: async (token: string, newPassword: string) => {
    await apiClient.post('/auth/reset-password', { token, newPassword });
  },
};
