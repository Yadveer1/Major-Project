import { apiClient } from './client';
import { ApiResponse, PageResponse } from '@/types/common';
import {
  LostFoundItemResponse,
  CreateLostFoundItemRequest,
  ClaimResponse,
  CreateClaimRequest,
  ClaimDecisionRequest,
  ItemType,
  LostFoundStatus,
} from '@/types/lostFound';

export const lostFoundApi = {
  searchItems: async (
    type?: ItemType,
    status?: LostFoundStatus,
    category?: string,
    query?: string,
    page = 0,
    size = 20
  ): Promise<ApiResponse<PageResponse<LostFoundItemResponse>>> => {
    const res = await apiClient.get<ApiResponse<PageResponse<LostFoundItemResponse>>>('/lost-found', {
      params: { type, status, category, query, page, size },
    });
    return res.data;
  },

  getItemById: async (id: number | string): Promise<ApiResponse<LostFoundItemResponse>> => {
    const res = await apiClient.get<ApiResponse<LostFoundItemResponse>>(`/lost-found/${id}`);
    return res.data;
  },

  reportItem: async (payload: CreateLostFoundItemRequest): Promise<ApiResponse<LostFoundItemResponse>> => {
    const res = await apiClient.post<ApiResponse<LostFoundItemResponse>>('/lost-found', payload);
    return res.data;
  },

  updateItemStatus: async (id: number | string, status: LostFoundStatus): Promise<ApiResponse<LostFoundItemResponse>> => {
    const res = await apiClient.patch<ApiResponse<LostFoundItemResponse>>(`/lost-found/${id}/status`, null, {
      params: { status },
    });
    return res.data;
  },

  submitClaim: async (itemId: number | string, payload: CreateClaimRequest): Promise<ApiResponse<ClaimResponse>> => {
    const res = await apiClient.post<ApiResponse<ClaimResponse>>(`/lost-found/${itemId}/claims`, payload);
    return res.data;
  },

  getItemClaims: async (itemId: number | string): Promise<ApiResponse<ClaimResponse[]>> => {
    const res = await apiClient.get<ApiResponse<ClaimResponse[]>>(`/lost-found/${itemId}/claims`);
    return res.data;
  },

  decideClaim: async (claimId: number | string, payload: ClaimDecisionRequest): Promise<ApiResponse<ClaimResponse>> => {
    const res = await apiClient.patch<ApiResponse<ClaimResponse>>(`/lost-found/claims/${claimId}/decision`, payload);
    return res.data;
  },
};
