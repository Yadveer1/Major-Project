export type FacilityType =
  | 'LABORATORY'
  | 'AUDITORIUM'
  | 'SEMINAR_HALL'
  | 'SPORTS_FACILITY'
  | 'CLASSROOM'
  | 'CONFERENCE_ROOM'
  | 'MEETING_ROOM'
  | 'WORKSHOP'
  | 'OTHER';

export type FacilityStatus = 'AVAILABLE' | 'BOOKED' | 'UNDER_MAINTENANCE' | 'TEMPORARILY_UNAVAILABLE';

export interface FacilityResponse {
  id: number;
  name: string;
  facilityType: FacilityType;
  building: string;
  floor: string;
  capacity: number;
  status: FacilityStatus;
  equipment?: string;
  description?: string;
  imageUrl?: string;
  departmentId?: number;
  departmentName?: string;
}

export type BookingStatus =
  | 'PENDING'
  | 'APPROVED'
  | 'REJECTED'
  | 'CANCELLED'
  | 'COMPLETED';

export interface BookingResponse {
  id: number;
  facility: FacilityResponse;
  requester: { id: number; name: string; email: string };
  bookingDate: string;
  startTime: string;
  endTime: string;
  purpose: string;
  status: BookingStatus;
  approvedById?: number;
  approvedByName?: string;
  rejectionReason?: string;
  createdAt: string;
}

export interface BookingAvailabilityCheck {
  facilityId: number;
  date: string;
  startTime: string;
  endTime: string;
}

export interface BookingAvailabilityResponse {
  available: boolean;
  facilityId: number;
  date: string;
  conflictingBookings?: {
    id: number;
    startTime: string;
    endTime: string;
    purpose?: string;
  }[];
}

export interface CreateBookingRequest {
  facilityId: number;
  purpose: string;
  bookingDate: string;
  startTime: string;
  endTime: string;
}

export interface DecideBookingRequest {
  approved: boolean;
  rejectionReason?: string;
}
