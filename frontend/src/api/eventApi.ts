import { apiClient } from './client';
import { ApiResponse, PageResponse } from '@/types/common';
import {
  EventResponse,
  CreateEventRequest,
  EventRegistrationResponse,
  QRAttendanceTokenResponse,
  VerifyAttendanceRequest,
} from '@/types/event';

export const eventApi = {
  listEvents: async (page = 0, size = 20): Promise<ApiResponse<PageResponse<EventResponse>>> => {
    const res = await apiClient.get<ApiResponse<PageResponse<EventResponse>>>('/events', {
      params: { page, size },
    });
    return res.data;
  },

  getEventById: async (id: number | string): Promise<ApiResponse<EventResponse>> => {
    const res = await apiClient.get<ApiResponse<EventResponse>>(`/events/${id}`);
    return res.data;
  },

  createEvent: async (payload: CreateEventRequest): Promise<ApiResponse<EventResponse>> => {
    const res = await apiClient.post<ApiResponse<EventResponse>>('/events', payload);
    return res.data;
  },

  registerForEvent: async (eventId: number | string): Promise<ApiResponse<EventRegistrationResponse>> => {
    const res = await apiClient.post<ApiResponse<EventRegistrationResponse>>(`/events/${eventId}/register`);
    return res.data;
  },

  generateQrAttendanceToken: async (eventId: number | string): Promise<ApiResponse<QRAttendanceTokenResponse>> => {
    const res = await apiClient.get<ApiResponse<QRAttendanceTokenResponse>>(`/events/${eventId}/attendance/qr`);
    return res.data;
  },

  verifyAttendance: async (eventId: number | string, payload: VerifyAttendanceRequest): Promise<ApiResponse<void>> => {
    const res = await apiClient.post<ApiResponse<void>>(`/events/${eventId}/attendance/verify`, payload);
    return res.data;
  },
};
