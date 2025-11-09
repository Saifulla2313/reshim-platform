/**
 * Сервис получения отзывов пользователя
 */

import { ReviewRepository } from '../../repositories/review.repository';
import { UserRepository } from '../../repositories/user.repository';
import { UserReviewsResponseDto, ReviewResponseDto } from '../../types/reviews/review.response.dto';
import { NotFoundError } from '../../utils/errors';

export class GetUserReviewsService {
  /**
   * Получить отзывы пользователя с статистикой
   */
  static async getUserReviews(
    userId: string,
    options?: {
      page?: number;
      limit?: number;
    }
  ): Promise<UserReviewsResponseDto> {
    // Проверка существования пользователя
    const user = await UserRepository.findById(userId);
    if (!user) {
      throw new NotFoundError('Пользователь не найден');
    }

    // Получение отзывов
    const { reviews, total } = await ReviewRepository.findByUserId(userId, options);

    // Получение распределения рейтингов
    const ratingDistribution = await ReviewRepository.getRatingDistribution(userId);

    // Расчет среднего рейтинга
    const averageRating = user.rating || 0;

    // Преобразование в DTO
    const reviewDtos: ReviewResponseDto[] = reviews.map(review => ({
      id: review.id,
      taskId: review.task_id,
      taskTitle: review.task_title,
      reviewerId: review.reviewer_id,
      reviewerName: review.reviewer_name,
      reviewerAvatar: review.reviewer_avatar,
      revieweeId: review.reviewee_id,
      revieweeName: review.reviewee_name,
      revieweeAvatar: review.reviewee_avatar,
      rating: review.rating,
      comment: review.comment,
      createdAt: review.created_at,
    }));

    return {
      reviews: reviewDtos,
      stats: {
        totalReviews: total,
        averageRating: parseFloat(averageRating.toString()),
        ratingDistribution,
      },
    };
  }
}
