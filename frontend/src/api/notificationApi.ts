import { apiClient } from './client';
import { ApiResponse } from '@/types/common';
import { NotificationResponse } from '@/types/notification';

export const notificationApi = {
  getUnreadCount: async (): Promise<number> => {
    const res = await apiClient.get<ApiResponse<{ unreadCount: number }>>('/notifications/unread-count');
    return res.data.data.unreadCount;
  },
  getNotifications: async (unreadOnly = false): Promise<ApiResponse<NotificationResponse[]>> => {
    const res = await apiClient.get<ApiResponse<any>>('/notifications', {
      params: { unreadOnly },
    });
    const raw = res.data?.data;
    const list: NotificationResponse[] = Array.isArray(raw)
      ? raw
      : Array.isArray(raw?.content)
      ? raw.content
      : [];
    return {
      ...res.data,
      data: list,
    };
  },

  markAsRead: async (id: number | string): Promise<ApiResponse<void>> => {
    const res = await apiClient.patch<ApiResponse<void>>(`/notifications/${id}/read`);
    return res.data;
  },
};
