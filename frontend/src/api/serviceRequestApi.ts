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

type RequestWire = ServiceRequestResponse & {
  title: string; description: string;
  serviceType: ServiceTypeResponse;
  requester: { id: number; name: string; email: string };
  assignedDepartment?: { id: number; name: string };
  assignedStaff?: { id: number; name: string };
};
const normalizeRequest = (item: RequestWire): ServiceRequestResponse => ({
  ...item, purpose: item.title, additionalDetails: item.description,
  serviceTypeId: item.serviceType?.id, serviceTypeName: item.serviceType?.name,
  studentId: item.requester?.id, studentName: item.requester?.name, studentEmail: item.requester?.email,
  departmentId: item.assignedDepartment?.id ?? item.serviceType?.departmentId,
  departmentName: item.assignedDepartment?.name ?? item.serviceType?.departmentName ?? '',
  assignedStaffId: item.assignedStaff?.id, assignedStaffName: item.assignedStaff?.name,
});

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
    return { ...res.data, data: res.data.data.map(type => {
      const department = (type as ServiceTypeResponse & { targetDepartment?: { id: number; name: string } }).targetDepartment;
      return { ...type, departmentId: department?.id ?? type.departmentId, departmentName: department?.name };
    }) };
  },

  searchRequests: async (params: ServiceRequestSearchParams = {}): Promise<ApiResponse<PageResponse<ServiceRequestResponse>>> => {
    const res = await apiClient.get<ApiResponse<PageResponse<ServiceRequestResponse>>>('/service-requests', {
      params,
    });
    return { ...res.data, data: { ...res.data.data, content: res.data.data.content.map(item => normalizeRequest(item as RequestWire)) } };
  },

  getRequestById: async (id: number | string): Promise<ApiResponse<ServiceRequestResponse>> => {
    const res = await apiClient.get<ApiResponse<ServiceRequestResponse>>(`/service-requests/${id}`);
    return { ...res.data, data: normalizeRequest(res.data.data as RequestWire) };
  },

  createRequest: async (payload: CreateServiceRequest): Promise<ApiResponse<ServiceRequestResponse>> => {
    const res = await apiClient.post<ApiResponse<ServiceRequestResponse>>('/service-requests', { serviceTypeId: payload.serviceTypeId, title: payload.purpose, description: payload.additionalDetails || payload.purpose });
    return { ...res.data, data: normalizeRequest(res.data.data as RequestWire) };
  },

  assignRequest: async (id: number | string, payload: AssignServiceRequest): Promise<ApiResponse<ServiceRequestResponse>> => {
    const res = await apiClient.patch<ApiResponse<ServiceRequestResponse>>(`/service-requests/${id}/assign`, payload);
    return { ...res.data, data: normalizeRequest(res.data.data as RequestWire) };
  },

  updateStatus: async (id: number | string, payload: UpdateServiceRequestStatus): Promise<ApiResponse<ServiceRequestResponse>> => {
    const res = await apiClient.patch<ApiResponse<ServiceRequestResponse>>(`/service-requests/${id}/status`, payload);
    return { ...res.data, data: normalizeRequest(res.data.data as RequestWire) };
  },
};
