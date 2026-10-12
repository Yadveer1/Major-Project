export type FeedbackReferenceType = 'COMPLAINT' | 'SERVICE_REQUEST' | 'EVENT';

export interface FeedbackRequest {
  referenceType: FeedbackReferenceType;
  referenceId: string;
  rating: number; // 1 to 5
  comment: string;
}

export interface FeedbackResponse {
  id: number;
  userId: number;
  userName: string;
  referenceType: FeedbackReferenceType;
  referenceId: string;
  rating: number;
  comment: string;
  createdAt: string;
}

export interface FeedbackSummaryResponse {
  averageRating: number;
  totalReviews: number;
  reviews: FeedbackResponse[];
}
