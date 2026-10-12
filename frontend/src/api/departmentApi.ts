import { apiClient } from './client';
import { ApiResponse, PageResponse } from '@/types/common';
import {
  DepartmentResponse,
  CreateDepartmentRequest,
  DepartmentStatus,
} from '@/types/department';

export const departmentApi = {
  getDepartments: async (status?: DepartmentStatus, page = 0, size = 20): Promise<ApiResponse<PageResponse<DepartmentResponse>>> => {
    const res = await apiClient.get<ApiResponse<PageResponse<DepartmentResponse>>>('/departments', {
      params: { status, page, size },
    });
    return res.data;
  },

  getActiveDepartments: async (): Promise<ApiResponse<DepartmentResponse[]>> => {
    const res = await apiClient.get<ApiResponse<DepartmentResponse[]>>('/departments/active');
    return res.data;
  },

  getDepartmentById: async (id: number | string): Promise<ApiResponse<DepartmentResponse>> => {
    const res = await apiClient.get<ApiResponse<DepartmentResponse>>(`/departments/${id}`);
    return res.data;
  },

  createDepartment: async (payload: CreateDepartmentRequest): Promise<ApiResponse<DepartmentResponse>> => {
    const res = await apiClient.post<ApiResponse<DepartmentResponse>>('/departments', payload);
    return res.data;
  },

  updateDepartment: async (id: number | string, payload: CreateDepartmentRequest): Promise<ApiResponse<DepartmentResponse>> => {
    const res = await apiClient.put<ApiResponse<DepartmentResponse>>(`/departments/${id}`, payload);
    return res.data;
  },

  updateDepartmentStatus: async (id: number | string, status: DepartmentStatus): Promise<ApiResponse<DepartmentResponse>> => {
    const res = await apiClient.patch<ApiResponse<DepartmentResponse>>(`/departments/${id}/status`, { status });
    return res.data;
  },
};
