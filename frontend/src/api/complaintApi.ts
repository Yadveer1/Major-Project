import { apiClient } from './client';
import { ApiResponse, PageResponse } from '@/types/common';
import {
  ComplaintCategory,
  ComplaintResponse,
  CreateComplaintRequest,
  AssignComplaintRequest,
  UpdateComplaintStatusRequest,
  AddCommentRequest,
  ComplaintComment,
  ComplaintStatus,
  ComplaintPriority,
} from '@/types/complaint';

export interface ComplaintSearchParams {
  page?: number;
  size?: number;
  query?: string;
  status?: ComplaintStatus;
  priority?: ComplaintPriority;
  categoryId?: number;
  departmentId?: number;
  assignedStaffId?: number;
}

export const complaintApi = {
  getCategories: async (): Promise<ApiResponse<ComplaintCategory[]>> => {
    const res = await apiClient.get<ApiResponse<ComplaintCategory[]>>('/complaints/categories');
    return res.data;
  },

  searchComplaints: async (params: ComplaintSearchParams = {}): Promise<ApiResponse<PageResponse<ComplaintResponse>>> => {
    const res = await apiClient.get<ApiResponse<PageResponse<ComplaintResponse>>>('/complaints', {
      params,
    });
    return res.data;
  },

  getComplaintById: async (id: number | string): Promise<ApiResponse<ComplaintResponse>> => {
    const res = await apiClient.get<ApiResponse<ComplaintResponse>>(`/complaints/${id}`);
    return res.data;
  },

  createComplaint: async (payload: CreateComplaintRequest): Promise<ApiResponse<ComplaintResponse>> => {
    const res = await apiClient.post<ApiResponse<ComplaintResponse>>('/complaints', payload);
    return res.data;
  },

  assignComplaint: async (id: number | string, payload: AssignComplaintRequest): Promise<ApiResponse<ComplaintResponse>> => {
    const res = await apiClient.patch<ApiResponse<ComplaintResponse>>(`/complaints/${id}/assign`, payload);
    return res.data;
  },

  updateStatus: async (id: number | string, payload: UpdateComplaintStatusRequest): Promise<ApiResponse<ComplaintResponse>> => {
    const res = await apiClient.patch<ApiResponse<ComplaintResponse>>(`/complaints/${id}/status`, payload);
    return res.data;
  },

  addComment: async (id: number | string, payload: AddCommentRequest): Promise<ApiResponse<ComplaintComment>> => {
    const res = await apiClient.post<ApiResponse<ComplaintComment>>(`/complaints/${id}/comments`, payload);
    return res.data;
  },
};
