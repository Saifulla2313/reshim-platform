/**
 * Сервис обновления задачи
 */

import { TaskRepository } from '../../repositories/task.repository';
import { CategoryRepository } from '../../repositories/category.repository';
import { UpdateTaskRequestDto } from '../../types/tasks/task.request.dto';
import { TaskResponseDto } from '../../types/tasks/task.response.dto';
import { NotFoundError, ForbiddenError, ValidationError } from '../../utils/errors';

export class UpdateTaskService {
  /**
   * Обновить задачу
   */
  static async updateTask(
    taskId: string,
    userId: string,
    data: UpdateTaskRequestDto
  ): Promise<TaskResponseDto> {
    // Проверка существования задачи
    const task = await TaskRepository.findById(taskId);
    if (!task) {
      throw new NotFoundError('Задача не найдена');
    }

    // Проверка прав доступа
    const isOwner = await TaskRepository.isOwner(taskId, userId);
    if (!isOwner) {
      throw new ForbiddenError('Нет прав для изменения этой задачи');
    }

    // Проверка категории, если она изменяется
    if (data.category_id) {
      const categoryExists = await CategoryRepository.exists(data.category_id);
      if (!categoryExists) {
        throw new NotFoundError('Категория не найдена');
      }
    }

    // Валидация бюджета
    const budgetMin = data.budget_min ?? parseFloat(task.budget_min as any);
    const budgetMax = data.budget_max ?? parseFloat(task.budget_max as any);
    
    if (budgetMin > budgetMax) {
      throw new ValidationError('Минимальный бюджет не может быть больше максимального');
    }

    // Обновление задачи
    const updatedTask = await TaskRepository.update(taskId, {
      ...data,
      deadline: data.deadline ? new Date(data.deadline) : undefined,
    });

    // Получение обновленной задачи с деталями
    const taskWithDetails = await TaskRepository.findByIdWithDetails(updatedTask.id);
    
    if (!taskWithDetails) {
      throw new Error('Задача обновлена, но не найдена');
    }

    return {
      id: taskWithDetails.id,
      title: taskWithDetails.title,
      description: taskWithDetails.description,
      categoryId: taskWithDetails.category_id,
      categoryName: taskWithDetails.category_name,
      posterId: taskWithDetails.poster_id,
      posterName: taskWithDetails.poster_name,
      posterAvatar: taskWithDetails.poster_avatar,
      posterRating: parseFloat(taskWithDetails.poster_rating as any) || 0,
      budgetMin: parseFloat(taskWithDetails.budget_min as any),
      budgetMax: parseFloat(taskWithDetails.budget_max as any),
      deadline: taskWithDetails.deadline,
      location: taskWithDetails.location,
      status: taskWithDetails.status,
      offersCount: taskWithDetails.offers_count,
      createdAt: taskWithDetails.created_at,
      updatedAt: taskWithDetails.updated_at,
    };
  }
}
