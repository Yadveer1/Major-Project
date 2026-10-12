import { apiClient } from './client';
import { ApiResponse } from '@/types/common';
import { NoticeResponse, CreateNoticeRequest } from '@/types/notice';

export const noticeApi = {
  getNotices: async (): Promise<ApiResponse<NoticeResponse[]>> => {
    const res = await apiClient.get<ApiResponse<any>>('/notices');
    const raw = res.data?.data;
    const list: NoticeResponse[] = Array.isArray(raw)
      ? raw
      : Array.isArray(raw?.content)
      ? raw.content
      : [];
    return {
      ...res.data,
      data: list,
    };
  },

  publishNotice: async (payload: CreateNoticeRequest): Promise<ApiResponse<NoticeResponse>> => {
    const res = await apiClient.post<ApiResponse<NoticeResponse>>('/notices', payload);
    return res.data;
  },
};
