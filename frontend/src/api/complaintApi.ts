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

type Person = { id: number; name: string; email: string; role: string };
type ComplaintWire = Omit<ComplaintResponse, 'comments'> & {
  reporter: Person;
  assignedStaff?: Person;
  assignedDepartment?: { id: number; name: string };
  dueAt?: string;
  comments?: Array<ComplaintComment & { author: Person; internal?: boolean }>;
};
const normalizeComplaint = (item: ComplaintWire): ComplaintResponse => ({
  ...item,
  reporterId: item.reporter?.id,
  reporterName: item.reporter?.name,
  reporterEmail: item.reporter?.email,
  categoryId: item.category?.id,
  categoryName: item.category?.name,
  departmentId: item.assignedDepartment?.id,
  departmentName: item.assignedDepartment?.name,
  assignedStaffId: item.assignedStaff?.id,
  assignedStaffName: item.assignedStaff?.name,
  slaDeadline: item.dueAt,
  comments: item.comments?.map(comment => ({ ...comment, authorId: comment.author?.id, authorName: comment.author?.name, authorRole: comment.author?.role, isInternal: comment.isInternal ?? comment.internal ?? false })),
});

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
      params: { ...params, staffId: params.assignedStaffId, assignedStaffId: undefined },
    });
    return { ...res.data, data: { ...res.data.data, content: res.data.data.content.map(item => normalizeComplaint(item as ComplaintWire)) } };
  },

  getComplaintById: async (id: number | string): Promise<ApiResponse<ComplaintResponse>> => {
    const res = await apiClient.get<ApiResponse<ComplaintResponse>>(`/complaints/${id}`);
    return { ...res.data, data: normalizeComplaint(res.data.data as ComplaintWire) };
  },

  createComplaint: async (payload: CreateComplaintRequest): Promise<ApiResponse<ComplaintResponse>> => {
    const res = await apiClient.post<ApiResponse<ComplaintResponse>>('/complaints', payload);
    return { ...res.data, data: normalizeComplaint(res.data.data as ComplaintWire) };
  },

  assignComplaint: async (id: number | string, payload: AssignComplaintRequest): Promise<ApiResponse<ComplaintResponse>> => {
    const res = await apiClient.patch<ApiResponse<ComplaintResponse>>(`/complaints/${id}/assign`, payload);
    return { ...res.data, data: normalizeComplaint(res.data.data as ComplaintWire) };
  },

  updateStatus: async (id: number | string, payload: UpdateComplaintStatusRequest): Promise<ApiResponse<ComplaintResponse>> => {
    const res = await apiClient.patch<ApiResponse<ComplaintResponse>>(`/complaints/${id}/status`, payload);
    return { ...res.data, data: normalizeComplaint(res.data.data as ComplaintWire) };
  },

  addComment: async (id: number | string, payload: AddCommentRequest): Promise<ApiResponse<ComplaintComment>> => {
    const res = await apiClient.post<ApiResponse<ComplaintComment>>(`/complaints/${id}/comments`, payload);
    return res.data;
  },
  reopen: async (id: number | string, reason: string): Promise<ApiResponse<ComplaintResponse>> => {
    const res = await apiClient.post<ApiResponse<ComplaintResponse>>(`/complaints/${id}/reopen`, { reason });
    return { ...res.data, data: normalizeComplaint(res.data.data as ComplaintWire) };
  },
};
