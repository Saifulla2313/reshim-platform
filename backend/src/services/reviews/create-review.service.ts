/**
 * Сервис создания отзыва
 */

import { ReviewRepository } from '../../repositories/review.repository';
import { TaskRepository } from '../../repositories/task.repository';
import { UserRepository } from '../../repositories/user.repository';
import { CreateReviewRequestDto } from '../../types/reviews/review.request.dto';
import { ReviewResponseDto } from '../../types/reviews/review.response.dto';
import { NotFoundError, ForbiddenError, ValidationError } from '../../utils/errors';
import { CreateNotificationService } from '../notifications/create-notification.service';

export class CreateReviewService {
  /**
   * Создать отзыв согласно бизнес-правилам
   * 
   * Правила:
   * 1. Отзыв можно оставить только после завершения задачи (status = 'completed')
   * 2. Каждый участник может оставить только один отзыв другому участнику в рамках одной задачи
   * 3. Автор задачи оставляет отзыв исполнителю
   * 4. Исполнитель оставляет отзыв автору задачи
   * 5. Нельзя оставить отзыв самому себе
   */
  static async createReview(
    userId: string,
    data: CreateReviewRequestDto
  ): Promise<ReviewResponseDto> {
    const { task_id, reviewee_id, rating, comment } = data;

    // Проверка существования задачи
    const task = await TaskRepository.findById(task_id);
    if (!task) {
      throw new NotFoundError('Задача не найдена');
    }

    // Правило 1: Задача должна быть завершена
    if (task.status !== 'completed') {
      throw new ValidationError('Отзыв можно оставить только для завершенной задачи');
    }

    // Получаем задачу с деталями (включая assigned_tasker_id)
    const taskDetails = await TaskRepository.findByIdWithDetails(task_id);
    if (!taskDetails) {
      throw new NotFoundError('Детали задачи не найдены');
    }

    // Проверяем участие в задаче (poster_id или assigned_tasker_id)
    const isTaskPoster = taskDetails.poster_id === userId;
    const isTaskTasker = (taskDetails as any).assigned_tasker_id === userId;

    if (!isTaskPoster && !isTaskTasker) {
      throw new ForbiddenError('Вы не участвовали в этой задаче');
    }

    // Правило 5: Нельзя оставить отзыв самому себе
    if (reviewee_id === userId) {
      throw new ValidationError('Нельзя оставить отзыв самому себе');
    }

    // Правило 3 и 4: Проверка валидности получателя отзыва
    if (isTaskPoster) {
      // Автор задачи может оставить отзыв только исполнителю
      if (reviewee_id !== (taskDetails as any).assigned_tasker_id) {
        throw new ValidationError('Вы можете оставить отзыв только исполнителю этой задачи');
      }
    } else if (isTaskTasker) {
      // Исполнитель может оставить отзыв только автору задачи
      if (reviewee_id !== taskDetails.poster_id) {
        throw new ValidationError('Вы можете оставить отзыв только автору этой задачи');
      }
    }

    // Правило 2: Проверка дублирования отзыва
    const hasReviewed = await ReviewRepository.hasUserReviewedTask(userId, task_id);
    if (hasReviewed) {
      throw new ValidationError('Вы уже оставили отзыв для этой задачи');
    }

    // Создание отзыва
    const review = await ReviewRepository.create({
      task_id,
      reviewer_id: userId,
      reviewee_id,
      rating,
      comment,
    });

    // Получение отзыва с деталями
    const reviewWithDetails = await ReviewRepository.findById(review.id);
    
    if (!reviewWithDetails) {
      throw new Error('Отзыв создан, но не найден');
    }

    // Отправить уведомление получателю отзыва
    const reviewer = await UserRepository.findById(userId);
    if (reviewer && taskDetails) {
      await CreateNotificationService.notifyNewReview({
        userId: reviewee_id,
        reviewerName: reviewer.name,
        rating,
        taskTitle: taskDetails.title,
        taskId: task_id,
      }).catch(() => {});
    }

    return {
      id: reviewWithDetails.id,
      taskId: reviewWithDetails.task_id,
      taskTitle: reviewWithDetails.task_title,
      reviewerId: reviewWithDetails.reviewer_id,
      reviewerName: reviewWithDetails.reviewer_name,
      reviewerAvatar: reviewWithDetails.reviewer_avatar,
      revieweeId: reviewWithDetails.reviewee_id,
      revieweeName: reviewWithDetails.reviewee_name,
      revieweeAvatar: reviewWithDetails.reviewee_avatar,
      rating: reviewWithDetails.rating,
      comment: reviewWithDetails.comment,
      createdAt: reviewWithDetails.created_at,
    };
  }
}
