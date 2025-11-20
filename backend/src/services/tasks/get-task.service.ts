/**
 * Сервис получения задачи по ID
 */

import { TaskRepository } from '../../repositories/task.repository';
import { TaskResponseDto } from '../../types/tasks/task.response.dto';
import { NotFoundError } from '../../utils/errors';

export class GetTaskService {
  /**
   * Получить задачу по ID
   */
  static async getTask(taskId: string): Promise<TaskResponseDto> {
    const task = await TaskRepository.findByIdWithDetails(taskId);
    
    if (!task) {
      throw new NotFoundError('Задача не найдена');
    }

    return {
      id: task.id,
      title: task.title,
      description: task.description,
      categoryId: task.category_id,
      categoryName: task.category_name,
      posterId: task.poster_id,
      posterName: task.poster_name,
      posterAvatar: task.poster_avatar,
      posterRating: parseFloat(task.poster_rating as any) || 0,
      budgetType: task.budget_type,
      budgetMin: task.budget_min ? parseFloat(task.budget_min as any) : undefined,
      budgetMax: task.budget_max ? parseFloat(task.budget_max as any) : undefined,
      hourlyRate: task.hourly_rate ? parseFloat(task.hourly_rate as any) : undefined,
      deadline: task.deadline,
      location: task.location,
      status: task.status,
      offersCount: task.offers_count,
      createdAt: task.created_at,
      updatedAt: task.updated_at,
    };
  }
}
