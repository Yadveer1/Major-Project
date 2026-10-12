export type FacilityType =
  | 'LAB'
  | 'AUDITORIUM'
  | 'SEMINAR_HALL'
  | 'SPORTS_GROUND'
  | 'CLASSROOM'
  | 'CONFERENCE_ROOM'
  | 'OTHER';

export type FacilityStatus = 'ACTIVE' | 'MAINTENANCE' | 'INACTIVE';

export interface FacilityResponse {
  id: number;
  name: string;
  code: string;
  type: FacilityType;
  building: string;
  floor: string;
  capacity: number;
  status: FacilityStatus;
  equipment?: string[];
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
  facilityId: number;
  facilityName: string;
  facilityBuilding?: string;
  facilityFloor?: string;
  userId: number;
  userName: string;
  userEmail: string;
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
