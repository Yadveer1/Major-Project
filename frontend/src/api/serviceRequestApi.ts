import { apiClient } from './client';
import { ApiResponse, PageResponse } from '@/types/common';
import {
  ServiceTypeResponse,
  ServiceRequestResponse,
  CreateServiceRequest,
  AssignServiceRequest,
  UpdateServiceRequestStatus,
  ServiceRequestStatus,
} from '@/types/serviceRequest';

export interface ServiceRequestSearchParams {
  page?: number;
  size?: number;
  departmentId?: number;
  staffId?: number;
  status?: ServiceRequestStatus;
  query?: string;
}

export const serviceRequestApi = {
  getServiceTypes: async (): Promise<ApiResponse<ServiceTypeResponse[]>> => {
    const res = await apiClient.get<ApiResponse<ServiceTypeResponse[]>>('/service-requests/types');
    return res.data;
  },

  searchRequests: async (params: ServiceRequestSearchParams = {}): Promise<ApiResponse<PageResponse<ServiceRequestResponse>>> => {
    const res = await apiClient.get<ApiResponse<PageResponse<ServiceRequestResponse>>>('/service-requests', {
      params,
    });
    return res.data;
  },

  getRequestById: async (id: number | string): Promise<ApiResponse<ServiceRequestResponse>> => {
    const res = await apiClient.get<ApiResponse<ServiceRequestResponse>>(`/service-requests/${id}`);
    return res.data;
  },

  createRequest: async (payload: CreateServiceRequest): Promise<ApiResponse<ServiceRequestResponse>> => {
    const res = await apiClient.post<ApiResponse<ServiceRequestResponse>>('/service-requests', payload);
    return res.data;
  },

  assignRequest: async (id: number | string, payload: AssignServiceRequest): Promise<ApiResponse<ServiceRequestResponse>> => {
    const res = await apiClient.patch<ApiResponse<ServiceRequestResponse>>(`/service-requests/${id}/assign`, payload);
    return res.data;
  },

  updateStatus: async (id: number | string, payload: UpdateServiceRequestStatus): Promise<ApiResponse<ServiceRequestResponse>> => {
    const res = await apiClient.patch<ApiResponse<ServiceRequestResponse>>(`/service-requests/${id}/status`, payload);
    return res.data;
  },
};
