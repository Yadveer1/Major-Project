export type CertificateType =
  | 'PARTICIPATION'
  | 'VOLUNTEER'
  | 'RUNNER_UP'
  | 'COORDINATOR'
  | 'ORGANIZER'
  | 'WINNER';

export interface CertificateResponse {
  id: number;
  certificateNumber: string;
  studentId: number;
  studentName: string;
  studentRollNumber?: string;
  studentEmail?: string;
  eventId: number;
  eventTitle: string;
  certificateType: CertificateType;
  description?: string;
  issuedAt: string;
  verified?: boolean;
}

export interface IssueCertificateRequest {
  studentId: number;
  eventId: number;
  certificateType: CertificateType;
  description?: string;
}

export interface CertificateVerificationResponse {
  verified: boolean;
  certificateNumber: string;
  studentName: string;
  eventTitle: string;
  certificateType: CertificateType;
  description?: string;
  issuedAt: string;
}
