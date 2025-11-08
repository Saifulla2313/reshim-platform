/**
 * DTOs для ответов API offers
 */

export interface OfferResponseDto {
  id: string;
  taskId: string;
  taskerId: string;
  taskerName: string;
  taskerAvatar: string | null;
  taskerRating: number;
  taskerReviewsCount: number;
  taskerCompletedTasks: number;
  price: number;
  description: string;
  estimatedTime: string | null;
  status: 'pending' | 'accepted' | 'rejected' | 'withdrawn';
  rejectionReason: string | null;
  acceptedAt: Date | null;
  rejectedAt: Date | null;
  withdrawnAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface OfferWithTaskResponseDto extends OfferResponseDto {
  task: {
    id: string;
    title: string;
    status: string;
    authorId: string;
    authorName: string;
  };
}

export interface OffersListResponseDto {
  offers: OfferResponseDto[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}
