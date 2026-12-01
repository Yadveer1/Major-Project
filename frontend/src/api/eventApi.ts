import { apiClient } from './client';
import { ApiResponse, PageResponse } from '@/types/common';
import {
  EventResponse,
  CreateEventRequest,
  EventRegistrationResponse,
  EventStatus,
  QRAttendanceTokenResponse,
  VerifyAttendanceRequest,
} from '@/types/event';

type EventWire = EventResponse & { venueName?: string; venueFacility?: { id: number; name: string }; organizer?: { id: number; name: string }; club?: { id: number; name: string }; department?: { id: number; name: string } };
const normalizeEvent = (event: EventWire): EventResponse => ({
  ...event,
  venue: event.venueName || event.venueFacility?.name,
  facilityId: event.venueFacility?.id,
  facilityName: event.venueFacility?.name,
  organizerId: event.organizer?.id ?? event.organizerId,
  organizerName: event.organizer?.name ?? event.organizerName,
  clubId: event.club?.id,
  clubName: event.club?.name,
  departmentId: event.department?.id,
  departmentName: event.department?.name,
});

export const eventApi = {
  listEvents: async (page = 0, size = 20): Promise<ApiResponse<PageResponse<EventResponse>>> => {
    const res = await apiClient.get<ApiResponse<PageResponse<EventResponse>>>('/events', {
      params: { page, size },
    });
    return { ...res.data, data: { ...res.data.data, content: res.data.data.content.map(event => normalizeEvent(event as EventWire)) } };
  },

  getEventById: async (id: number | string): Promise<ApiResponse<EventResponse>> => {
    const res = await apiClient.get<ApiResponse<EventResponse>>(`/events/${id}`);
    return { ...res.data, data: normalizeEvent(res.data.data as EventWire) };
  },

  createEvent: async (payload: CreateEventRequest): Promise<ApiResponse<EventResponse>> => {
    const { venue, facilityId, ...rest } = payload;
    const res = await apiClient.post<ApiResponse<EventResponse>>('/events', { ...rest, venueName: venue, venueFacilityId: facilityId });
    return { ...res.data, data: normalizeEvent(res.data.data as EventWire) };
  },

  updateStatus: async (id: number | string, status: EventStatus): Promise<ApiResponse<EventResponse>> => {
    const res = await apiClient.patch<ApiResponse<EventResponse>>(`/events/${id}/status`, { status });
    return { ...res.data, data: normalizeEvent(res.data.data as EventWire) };
  },

  registerForEvent: async (eventId: number | string): Promise<ApiResponse<EventRegistrationResponse>> => {
    const res = await apiClient.post<ApiResponse<EventRegistrationResponse>>(`/events/${eventId}/register`);
    return res.data;
  },

  cancelRegistration: async (eventId: number | string): Promise<ApiResponse<void>> => {
    const res = await apiClient.delete<ApiResponse<void>>(`/events/${eventId}/register`);
    return res.data;
  },

  generateQrAttendanceToken: async (eventId: number | string): Promise<ApiResponse<QRAttendanceTokenResponse>> => {
    const res = await apiClient.get<ApiResponse<QRAttendanceTokenResponse>>(`/events/${eventId}/attendance/qr`);
    return res.data;
  },

  verifyAttendance: async (eventId: number | string, payload: VerifyAttendanceRequest): Promise<ApiResponse<void>> => {
    const res = await apiClient.post<ApiResponse<void>>(`/events/${eventId}/attendance/scan`, payload);
    return res.data;
  },
};
