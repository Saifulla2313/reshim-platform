/**
 * DTOs для запросов reviews
 */

export interface CreateReviewRequestDto {
  task_id: string;
  reviewee_id: string;
  rating: number;
  comment?: string;
}
