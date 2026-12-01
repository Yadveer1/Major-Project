export type ComplaintPriority = 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';

export type ComplaintStatus =
  | 'SUBMITTED'
  | 'ASSIGNED'
  | 'IN_PROGRESS'
  | 'RESOLVED'
  | 'CLOSED'
  | 'REOPENED';

export type SlaStatus = 'WITHIN_SLA' | 'AT_RISK' | 'BREACHED' | 'RESOLVED';

export interface ComplaintCategory {
  id: number;
  name: string;
  code: string;
  description?: string;
  defaultDepartmentId?: number;
  defaultPriority?: ComplaintPriority;
  slaHours?: number;
}

export interface ComplaintComment {
  id: number;
  complaintId: number;
  authorId: number;
  authorName: string;
  authorRole: string;
  authorAvatar?: string;
  comment: string;
  isInternal: boolean;
  createdAt: string;
}

export interface ComplaintTimelineEntry {
  id: number;
  status: ComplaintStatus;
  actorName: string;
  actorRole: string;
  remarks?: string;
  timestamp: string;
}

export interface ComplaintResponse {
  id: number;
  complaintNumber: string;
  title: string;
  description: string;
  location: string;
  category?: ComplaintCategory;
  categoryId?: number;
  categoryName?: string;
  departmentId?: number;
  departmentName?: string;
  reporterId: number;
  reporterName: string;
  reporterEmail: string;
  assignedStaffId?: number;
  assignedStaffName?: string;
  priority: ComplaintPriority;
  status: ComplaintStatus;
  slaStatus: SlaStatus;
  slaDeadline?: string;
  resolutionNote?: string;
  resolvedAt?: string;
  createdAt: string;
  updatedAt: string;
  comments?: ComplaintComment[];
  timeline?: ComplaintTimelineEntry[];
  attachmentUrls?: string[];
}

export interface CreateComplaintRequest {
  title: string;
  description: string;
  location: string;
  categoryCode?: string;
  priority?: ComplaintPriority;
  attachmentUrls?: string[];
}

export interface AssignComplaintRequest {
  staffId?: number;
  departmentId?: number;
  remarks?: string;
}

export interface UpdateComplaintStatusRequest {
  status: ComplaintStatus;
  note?: string;
}

export interface AddCommentRequest {
  comment: string;
  isInternal?: boolean;
}
