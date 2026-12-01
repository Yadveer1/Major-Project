export type NotificationType =
  | 'COMPLAINT_CREATED'
  | 'COMPLAINT_ASSIGNED'
  | 'COMPLAINT_UPDATED'
  | 'COMPLAINT_RESOLVED'
  | 'SLA_BREACHED'
  | 'ESCALATION_CREATED'
  | 'REQUEST_CREATED'
  | 'REQUEST_UPDATED'
  | 'BOOKING_CREATED'
  | 'BOOKING_APPROVED'
  | 'BOOKING_REJECTED'
  | 'EVENT_REGISTERED'
  | 'EVENT_REMINDER'
  | 'NOTICE_PUBLISHED'
  | 'CERTIFICATE_AVAILABLE'
  | 'SYSTEM';

export interface NotificationResponse {
  id: number;
  userId: number;
  title: string;
  message: string;
  type: NotificationType;
  referenceType?: string;
  referenceId?: string;
  read: boolean;
  createdAt: string;
}

export interface WebSocketNotification {
  id: number;
  title: string;
  message: string;
  type: NotificationType;
  referenceType?: string;
  referenceId?: string;
  timestamp: string;
}
