export type TargetAudience = 'ALL' | 'FACULTY' | 'STAFF';
export type NoticePriority = 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';

export interface NoticeResponse {
  id: number;
  title: string;
  content: string;
  authorId: number;
  authorName: string;
  departmentId?: number;
  departmentName?: string;
  targetAudience: TargetAudience;
  priority: NoticePriority;
  pinned: boolean;
  publishedAt: string;
  expiresAt?: string;
  attachmentUrls?: string[];
}

export interface CreateNoticeRequest {
  title: string;
  content: string;
  departmentId?: number;
  targetAudience: TargetAudience;
  priority: NoticePriority;
  pinned?: boolean;
  expiresAt?: string;
}
