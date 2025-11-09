/**
 * DTOs для ответов reviews
 */

export interface ReviewResponseDto {
  id: string;
  taskId: string;
  taskTitle?: string;
  reviewerId: string;
  reviewerName: string;
  reviewerAvatar?: string;
  revieweeId: string;
  revieweeName: string;
  revieweeAvatar?: string;
  rating: number;
  comment?: string;
  createdAt: Date;
}

export interface UserReviewsResponseDto {
  reviews: ReviewResponseDto[];
  stats: {
    totalReviews: number;
    averageRating: number;
    ratingDistribution: {
      5: number;
      4: number;
      3: number;
      2: number;
      1: number;
    };
  };
}
