export type DepartmentStatus = 'ACTIVE' | 'INACTIVE';

export interface DepartmentResponse {
  id: number;
  name: string;
  code: string;
  description?: string;
  status: DepartmentStatus;
  hodId?: number;
  hodName?: string;
  memberCount?: number;
  createdAt?: string;
}

export interface CreateDepartmentRequest {
  name: string;
  code: string;
  description?: string;
  hodId?: number;
}

export interface AuditLogResponse {
  id: number;
  actorId?: number;
  actorName: string;
  actorEmail?: string;
  action: string;
  entityType: string;
  entityId: string;
  oldValue?: string;
  newValue?: string;
  ipAddress?: string;
  timestamp: string;
}
