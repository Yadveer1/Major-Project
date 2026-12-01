export type EventType =
  | 'HACKATHON'
  | 'WORKSHOP'
  | 'SEMINAR'
  | 'CULTURAL'
  | 'SPORTS'
  | 'CONFERENCE'
  | 'WEBINAR'
  | 'OTHER';

export type EventStatus =
  | 'DRAFT'
  | 'PENDING_APPROVAL'
  | 'APPROVED'
  | 'ONGOING'
  | 'PUBLISHED'
  | 'CANCELLED'
  | 'COMPLETED';

export interface EventResponse {
  id: number;
  title: string;
  description: string;
  eventDate: string;
  startTime: string;
  endTime: string;
  venue?: string;
  facilityId?: number;
  facilityName?: string;
  organizerId: number;
  organizerName: string;
  clubId?: number;
  clubName?: string;
  departmentId?: number;
  departmentName?: string;
  capacity: number;
  registeredCount: number;
  registrationDeadline: string;
  eventType: EventType;
  status: EventStatus;
  rules?: string;
  posterUrl?: string;
  isRegistered?: boolean;
  canRegister?: boolean;
  createdAt: string;
}

export interface CreateEventRequest {
  title: string;
  description: string;
  eventDate: string;
  startTime: string;
  endTime: string;
  venue?: string;
  facilityId?: number;
  clubId?: number;
  departmentId?: number;
  capacity: number;
  registrationDeadline: string;
  eventType: EventType;
  rules?: string;
  posterUrl?: string;
}

export interface EventRegistrationResponse {
  id: number;
  eventId: number;
  eventTitle: string;
  studentId: number;
  studentName: string;
  studentRollNumber?: string;
  registeredAt: string;
  attended: boolean;
  attendedAt?: string;
}

export interface QRAttendanceTokenResponse {
  qrToken: string;
  eventId: number;
  validUntil: string;
}

export interface VerifyAttendanceRequest {
  qrToken: string;
  studentId: number;
}
