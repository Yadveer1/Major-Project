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
    const res = await apiClient.get<ApiResponse<UserSummary>>('/auth/me');
    return res.data;
  },

  logout: async (refreshToken?: string): Promise<ApiResponse<void>> => {
    const res = await apiClient.post<ApiResponse<void>>('/auth/logout', { refreshToken });
    return res.data;
  },

  refreshToken: async (refreshToken: string): Promise<ApiResponse<AuthResponse>> => {
    const res = await apiClient.post<ApiResponse<AuthResponse>>('/auth/refresh', { refreshToken });
    return res.data;
  },
};
