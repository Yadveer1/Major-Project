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

type ItemWire = LostFoundItemResponse & { itemType: ItemType; reportedBy: { id: number; name: string; email?: string } };
type ClaimWire = ClaimResponse & { claimant: { id: number; name: string; email: string }; contactPhone?: string; reviewRemarks?: string };
const normalizeItem = (item: ItemWire): LostFoundItemResponse => ({ ...item, type: item.itemType, reporterId: item.reportedBy?.id, reporterName: item.reportedBy?.name, reporterEmail: item.reportedBy?.email });
const normalizeClaim = (claim: ClaimWire): ClaimResponse => ({ ...claim, claimantId: claim.claimant?.id, claimantName: claim.claimant?.name, claimantEmail: claim.claimant?.email, claimantPhone: claim.contactPhone, reviewerNotes: claim.reviewRemarks });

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
    return { ...res.data, data: { ...res.data.data, content: res.data.data.content.map(item => normalizeItem(item as ItemWire)) } };
  },

  getItemById: async (id: number | string): Promise<ApiResponse<LostFoundItemResponse>> => {
    const res = await apiClient.get<ApiResponse<LostFoundItemResponse>>(`/lost-found/${id}`);
    return { ...res.data, data: normalizeItem(res.data.data as ItemWire) };
  },

  reportItem: async (payload: CreateLostFoundItemRequest): Promise<ApiResponse<LostFoundItemResponse>> => {
    const { type, ...rest } = payload;
    const res = await apiClient.post<ApiResponse<LostFoundItemResponse>>('/lost-found', { ...rest, itemType: type });
    return { ...res.data, data: normalizeItem(res.data.data as ItemWire) };
  },

  updateItemStatus: async (id: number | string, status: LostFoundStatus): Promise<ApiResponse<LostFoundItemResponse>> => {
    const res = await apiClient.patch<ApiResponse<LostFoundItemResponse>>(`/lost-found/${id}/status`, null, {
      params: { status },
    });
    return { ...res.data, data: normalizeItem(res.data.data as ItemWire) };
  },

  submitClaim: async (itemId: number | string, payload: CreateClaimRequest): Promise<ApiResponse<ClaimResponse>> => {
    const res = await apiClient.post<ApiResponse<ClaimResponse>>(`/lost-found/${itemId}/claims`, payload);
    return { ...res.data, data: normalizeClaim(res.data.data as ClaimWire) };
  },

  getItemClaims: async (itemId: number | string): Promise<ApiResponse<ClaimResponse[]>> => {
    const res = await apiClient.get<ApiResponse<ClaimResponse[]>>(`/lost-found/${itemId}/claims`);
    return { ...res.data, data: res.data.data.map(claim => normalizeClaim(claim as ClaimWire)) };
  },

  decideClaim: async (claimId: number | string, payload: ClaimDecisionRequest): Promise<ApiResponse<ClaimResponse>> => {
    const res = await apiClient.patch<ApiResponse<ClaimResponse>>(`/lost-found/claims/${claimId}/decision`, { approved: payload.approved, reviewRemarks: payload.remarks });
    return { ...res.data, data: normalizeClaim(res.data.data as ClaimWire) };
  },
};
