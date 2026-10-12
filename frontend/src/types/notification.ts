export type NotificationType =
  | 'COMPLAINT_UPDATE'
  | 'BOOKING_UPDATE'
  | 'EVENT_UPDATE'
  | 'NOTICE_PUBLISHED'
  | 'CERTIFICATE_ISSUED'
  | 'TASK_ASSIGNED'
  | 'GENERAL';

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
