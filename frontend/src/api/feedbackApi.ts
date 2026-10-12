import { apiClient } from './client';
import { ApiResponse } from '@/types/common';
import {
  FeedbackRequest,
  FeedbackResponse,
  FeedbackSummaryResponse,
  FeedbackReferenceType,
} from '@/types/feedback';

export const feedbackApi = {
  submitFeedback: async (payload: FeedbackRequest): Promise<ApiResponse<FeedbackResponse>> => {
    const res = await apiClient.post<ApiResponse<FeedbackResponse>>('/feedback', payload);
    return res.data;
  },

  getFeedbackSummary: async (
    referenceType: FeedbackReferenceType,
    referenceId: string
  ): Promise<ApiResponse<FeedbackSummaryResponse>> => {
    const res = await apiClient.get<ApiResponse<FeedbackSummaryResponse>>(
      `/feedback/${referenceType}/${referenceId}`
    );
    return res.data;
  },
};
