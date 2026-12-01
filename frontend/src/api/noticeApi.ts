import { apiClient } from './client';
import { ApiResponse } from '@/types/common';
import { NoticeResponse, CreateNoticeRequest } from '@/types/notice';

type NoticeWire = NoticeResponse & { author?: { id: number; name: string }; department?: { id: number; name: string } };
const normalizeNotice = (notice: NoticeWire): NoticeResponse => ({
  ...notice, authorId: notice.author?.id ?? notice.authorId, authorName: notice.author?.name ?? notice.authorName,
  departmentId: notice.department?.id, departmentName: notice.department?.name,
});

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
      data: list.map(notice => normalizeNotice(notice as NoticeWire)),
    };
  },

  publishNotice: async (payload: CreateNoticeRequest): Promise<ApiResponse<NoticeResponse>> => {
    const res = await apiClient.post<ApiResponse<NoticeResponse>>('/notices', payload);
    return { ...res.data, data: normalizeNotice(res.data.data as NoticeWire) };
  },
};
