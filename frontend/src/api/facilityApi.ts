import { apiClient } from './client';
import { ApiResponse, PageResponse } from '@/types/common';
import {
  FacilityResponse,
  BookingResponse,
  BookingAvailabilityResponse,
  CreateBookingRequest,
  DecideBookingRequest,
  BookingStatus,
} from '@/types/facility';

export const facilityApi = {
  listFacilities: async (): Promise<ApiResponse<FacilityResponse[]>> => {
    const res = await apiClient.get<ApiResponse<PageResponse<FacilityResponse>>>('/facilities', { params: { size: 1000 } });
    return { ...res.data, data: res.data.data.content };
  },

  getFacilityById: async (id: number | string): Promise<ApiResponse<FacilityResponse>> => {
    const res = await apiClient.get<ApiResponse<FacilityResponse>>(`/facilities/${id}`);
    return res.data;
  },
};

export interface BookingSearchParams {
  page?: number;
  size?: number;
  status?: BookingStatus;
  facilityId?: number;
  date?: string;
}

export const bookingApi = {
  checkAvailability: async (
    facilityId: number,
    date: string,
    startTime: string,
    endTime: string
  ): Promise<ApiResponse<BookingAvailabilityResponse>> => {
    const res = await apiClient.get<ApiResponse<BookingAvailabilityResponse>>('/bookings/availability', {
      params: { facilityId, date, startTime, endTime },
    });
    return res.data;
  },

  createBooking: async (payload: CreateBookingRequest): Promise<ApiResponse<BookingResponse>> => {
    const res = await apiClient.post<ApiResponse<BookingResponse>>('/bookings', payload);
    return res.data;
  },

  listMyBookings: async (): Promise<ApiResponse<BookingResponse[]>> => {
    const res = await bookingApi.listAllBookings({ page: 0, size: 1000 });
    return { ...res, data: res.data.content };
  },

  listAllBookings: async (params: BookingSearchParams = {}): Promise<ApiResponse<PageResponse<BookingResponse>>> => {
    const res = await apiClient.get<ApiResponse<PageResponse<BookingResponse>>>('/bookings', {
      params: { ...params, bookingDate: params.date, date: undefined },
    });
    return res.data;
  },

  decideBooking: async (id: number | string, payload: DecideBookingRequest): Promise<ApiResponse<BookingResponse>> => {
    const res = await apiClient.patch<ApiResponse<BookingResponse>>(`/bookings/${id}/approval`, payload);
    return res.data;
  },
  cancelBooking: async (id: number | string): Promise<ApiResponse<BookingResponse>> => {
    const res = await apiClient.post<ApiResponse<BookingResponse>>(`/bookings/${id}/cancel`);
    return res.data;
  },
};
