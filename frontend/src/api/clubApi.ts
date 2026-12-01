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

type ClubWire = ClubResponse & { department?: { id: number; name: string }; facultyCoordinator?: { id: number; name: string; email: string }; studentCoordinator?: { id: number; name: string; email: string }; members?: unknown[]; logo?: string };
const normalizeClub = (club: ClubWire): ClubResponse => {
  const coordinator = club.studentCoordinator ?? club.facultyCoordinator;
  return { ...club, coordinatorId: coordinator?.id ?? 0, coordinatorName: coordinator?.name ?? 'Not assigned', coordinatorEmail: coordinator?.email, departmentId: club.department?.id, departmentName: club.department?.name, logoUrl: club.logo, memberCount: club.memberCount ?? club.members?.length ?? 0 };
};

export const clubApi = {
  searchClubs: async (departmentId?: number, active?: boolean, query?: string): Promise<ApiResponse<PageResponse<ClubResponse>>> => {
    const res = await apiClient.get<ApiResponse<PageResponse<ClubResponse>>>('/clubs', {
      params: { departmentId, active, query },
    });
    return { ...res.data, data: { ...res.data.data, content: res.data.data.content.map(club => normalizeClub(club as ClubWire)) } };
  },

  getClubById: async (id: number | string): Promise<ApiResponse<ClubResponse>> => {
    const res = await apiClient.get<ApiResponse<ClubResponse>>(`/clubs/${id}`);
    return { ...res.data, data: normalizeClub(res.data.data as ClubWire) };
  },

  createClub: async (payload: CreateClubRequest): Promise<ApiResponse<ClubResponse>> => {
    const res = await apiClient.post<ApiResponse<ClubResponse>>('/clubs', payload);
    return { ...res.data, data: normalizeClub(res.data.data as ClubWire) };
  },

  addMember: async (clubId: number | string, userId: number, role: string): Promise<ApiResponse<ClubMemberResponse>> => {
    const res = await apiClient.post<ApiResponse<ClubMemberResponse>>(`/clubs/${clubId}/members`, {
      userId,
      position: role,
      roleInClub: role,
    });
    return res.data;
  },

  createRecruitment: async (clubId: number | string, payload: CreateRecruitmentRequest): Promise<ApiResponse<ClubRecruitmentResponse>> => {
    const startDate = new Date().toISOString().slice(0, 10);
    const res = await apiClient.post<ApiResponse<ClubRecruitmentResponse>>(`/clubs/${clubId}/recruitments`, { title: payload.title, description: `${payload.description}\nPositions: ${payload.openPositions.join(', ')}`, academicYear: String(new Date().getFullYear()), startDate, endDate: payload.deadline.slice(0, 10) });
    return res.data;
  },

  getRecruitments: async (clubId: number | string): Promise<ApiResponse<ClubRecruitmentResponse[]>> => {
    const res = await apiClient.get<ApiResponse<ClubRecruitmentResponse[]>>(`/clubs/${clubId}/recruitments`);
    return res.data;
  },

  applyForClub: async (recruitmentId: number | string, payload: ApplyRecruitmentRequest): Promise<ApiResponse<ClubApplicationResponse>> => {
    const res = await apiClient.post<ApiResponse<ClubApplicationResponse>>(`/clubs/recruitments/${recruitmentId}/apply`, { positionApplied: payload.positionApplied, statement: payload.statementOfPurpose });
    return res.data;
  },

  getApplications: async (recruitmentId: number | string): Promise<ApiResponse<ClubApplicationResponse[]>> => {
    const res = await apiClient.get<ApiResponse<Array<ClubApplicationResponse & { applicant: { id: number; name: string; email: string }; statement: string }>>>(`/clubs/recruitments/${recruitmentId}/applications`);
    return { ...res.data, data: res.data.data.map(application => ({ ...application, applicantId: application.applicant.id, applicantName: application.applicant.name, applicantEmail: application.applicant.email, statementOfPurpose: application.statement })) };
  },

  decideApplication: async (applicationId: number | string, status: ApplicationStatus, notes?: string): Promise<ApiResponse<ClubApplicationResponse>> => {
    const res = await apiClient.patch<ApiResponse<ClubApplicationResponse>>(`/clubs/applications/${applicationId}/decision`, {
      status,
      remarks: notes,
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
