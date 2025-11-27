/**
 * API методы для работы с отзывами
 */

import { get, post, ApiResponse } from "./client";

export interface Review {
  id: string;
  reviewer_id: string;
  reviewee_id: string;
  task_id: string;
  offer_id: string;
  rating: number;
  comment: string;
  created_at: string;
  reviewer_name?: string;
  reviewer_avatar?: string;
  task_title?: string;
}

export interface CreateReviewRequest {
  task_id: string;
  offer_id: string;
  reviewee_id: string;
  rating: number;
  comment: string;
}

export interface UserReviewsResponse {
  reviews: Review[];
  stats: {
    averageRating: number;
    totalReviews: number;
    ratingDistribution: {
      5: number;
      4: number;
      3: number;
      2: number;
      1: number;
    };
  };
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

/**
 * Создать отзыв
 */
export async function createReview(data: CreateReviewRequest): Promise<ApiResponse<Review>> {
  return post<ApiResponse<Review>>("/reviews", data);
}

/**
 * Получить отзывы пользователя
 */
export async function getUserReviews(
  userId: string,
  page: number = 1,
  limit: number = 10
): Promise<ApiResponse<UserReviewsResponse>> {
  return get<ApiResponse<UserReviewsResponse>>(
    `/reviews/user/${userId}?page=${page}&limit=${limit}`
  );
}
