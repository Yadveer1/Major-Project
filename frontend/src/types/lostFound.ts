export type ItemType = 'LOST' | 'FOUND';
export type LostFoundStatus = 'REPORTED' | 'UNDER_REVIEW' | 'CLAIMED' | 'VERIFIED' | 'RETURNED' | 'CLOSED';

export interface LostFoundItemResponse {
  id: number;
  type: ItemType;
  title: string;
  category: string;
  description: string;
  location: string;
  itemDate: string;
  status: LostFoundStatus;
  imageUrl?: string;
  reporterId: number;
  reporterName: string;
  reporterEmail?: string;
  reporterPhone?: string;
  createdAt: string;
}

export interface CreateLostFoundItemRequest {
  type: ItemType;
  title: string;
  category: string;
  description: string;
  location: string;
  itemDate: string;
  imageUrl?: string;
}

export interface ClaimResponse {
  id: number;
  itemId: number;
  itemTitle?: string;
  claimantId: number;
  claimantName: string;
  claimantEmail: string;
  claimantPhone?: string;
  proofDescription: string;
  proofAttachmentUrl?: string;
  status: 'PENDING' | 'APPROVED' | 'REJECTED';
  reviewerNotes?: string;
  createdAt: string;
}

export interface CreateClaimRequest {
  proofDescription: string;
  proofAttachmentUrl?: string;
}

export interface ClaimDecisionRequest {
  approved: boolean;
  remarks?: string;
}
