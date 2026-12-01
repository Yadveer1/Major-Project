export type ServiceRequestStatus =
  | 'SUBMITTED'
  | 'UNDER_REVIEW'
  | 'APPROVED'
  | 'IN_PROGRESS'
  | 'ASSIGNED'
  | 'COMPLETED'
  | 'REJECTED'
  | 'CLOSED';

export interface ServiceTypeResponse {
  id: number;
  name: string;
  code: string;
  description: string;
  departmentId: number;
  departmentName?: string;
  estimatedDays: number;
  requiresApproval: boolean;
}

export interface ServiceRequestTimeline {
  id: number;
  status: ServiceRequestStatus;
  actorName: string;
  remarks?: string;
  timestamp: string;
}

export interface ServiceRequestResponse {
  id: number;
  requestNumber: string;
  serviceTypeId: number;
  serviceTypeName: string;
  studentId: number;
  studentName: string;
  studentEmail: string;
  studentRollNumber?: string;
  departmentId: number;
  departmentName: string;
  assignedStaffId?: number;
  assignedStaffName?: string;
  status: ServiceRequestStatus;
  purpose: string;
  additionalDetails?: string;
  remarks?: string;
  attachmentUrls?: string[];
  slaDeadline?: string;
  createdAt: string;
  updatedAt: string;
  timeline?: ServiceRequestTimeline[];
}

export interface CreateServiceRequest {
  serviceTypeId: number;
  purpose: string;
  additionalDetails?: string;
  attachmentUrls?: string[];
}

export interface AssignServiceRequest {
  staffId?: number;
  departmentId?: number;
  remarks?: string;
}

export interface UpdateServiceRequestStatus {
  status: ServiceRequestStatus;
  remarks?: string;
}
