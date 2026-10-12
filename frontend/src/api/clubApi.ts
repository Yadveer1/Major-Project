import { apiClient } from './client';
import { ApiResponse, PageResponse } from '@/types/common';
import {
  ClubResponse,
  ClubMemberResponse,
  ClubRecruitmentResponse,
  ClubApplicationResponse,
  ClubTaskResponse,
  CreateClubRequest,
  CreateRecruitmentRequest,
  ApplyRecruitmentRequest,
  CreateClubTaskRequest,
  ClubTaskStatus,
  ApplicationStatus,
} from '@/types/club';

export const clubApi = {
  searchClubs: async (departmentId?: number, active?: boolean, query?: string): Promise<ApiResponse<PageResponse<ClubResponse>>> => {
    const res = await apiClient.get<ApiResponse<PageResponse<ClubResponse>>>('/clubs', {
      params: { departmentId, active, query },
    });
    return res.data;
  },

  getClubById: async (id: number | string): Promise<ApiResponse<ClubResponse>> => {
    const res = await apiClient.get<ApiResponse<ClubResponse>>(`/clubs/${id}`);
    return res.data;
  },

  createClub: async (payload: CreateClubRequest): Promise<ApiResponse<ClubResponse>> => {
    const res = await apiClient.post<ApiResponse<ClubResponse>>('/clubs', payload);
    return res.data;
  },

  addMember: async (clubId: number | string, userId: number, role: string): Promise<ApiResponse<ClubMemberResponse>> => {
    const res = await apiClient.post<ApiResponse<ClubMemberResponse>>(`/clubs/${clubId}/members`, {
      userId,
      role,
    });
    return res.data;
  },

  createRecruitment: async (clubId: number | string, payload: CreateRecruitmentRequest): Promise<ApiResponse<ClubRecruitmentResponse>> => {
    const res = await apiClient.post<ApiResponse<ClubRecruitmentResponse>>(`/clubs/${clubId}/recruitments`, payload);
    return res.data;
  },

  applyForClub: async (recruitmentId: number | string, payload: ApplyRecruitmentRequest): Promise<ApiResponse<ClubApplicationResponse>> => {
    const res = await apiClient.post<ApiResponse<ClubApplicationResponse>>(`/clubs/recruitments/${recruitmentId}/apply`, payload);
    return res.data;
  },

  decideApplication: async (applicationId: number | string, status: ApplicationStatus, notes?: string): Promise<ApiResponse<ClubApplicationResponse>> => {
    const res = await apiClient.patch<ApiResponse<ClubApplicationResponse>>(`/clubs/applications/${applicationId}/decision`, {
      status,
      notes,
    });
    return res.data;
  },

  createTask: async (clubId: number | string, payload: CreateClubTaskRequest): Promise<ApiResponse<ClubTaskResponse>> => {
    const res = await apiClient.post<ApiResponse<ClubTaskResponse>>(`/clubs/${clubId}/tasks`, payload);
    return res.data;
  },

  getClubTasks: async (clubId: number | string): Promise<ApiResponse<ClubTaskResponse[]>> => {
    const res = await apiClient.get<ApiResponse<ClubTaskResponse[]>>(`/clubs/${clubId}/tasks`);
    return res.data;
  },

  updateTaskStatus: async (taskId: number | string, status: ClubTaskStatus): Promise<ApiResponse<ClubTaskResponse>> => {
    const res = await apiClient.patch<ApiResponse<ClubTaskResponse>>(`/clubs/tasks/${taskId}/status`, null, {
      params: { status },
    });
    return res.data;
  },
};
