/**
 * Сервис создания задачи
 */

import { TaskRepository } from '../../repositories/task.repository';
import { CategoryRepository } from '../../repositories/category.repository';
import { CreateTaskRequestDto } from '../../types/tasks/task.request.dto';
import { TaskResponseDto } from '../../types/tasks/task.response.dto';
import { NotFoundError, ValidationError } from '../../utils/errors';
import logger from '../../utils/logger';

export class CreateTaskService {
  /**
   * Создать новую задачу
   */
  static async createTask(
    userId: string,
    data: CreateTaskRequestDto
  ): Promise<TaskResponseDto> {
    const { title, description, category_id, budget_min, budget_max, deadline, location } = data;

    logger.info('Checking category existence:', { category_id, data });

    // Проверка существования категории
    const categoryExists = await CategoryRepository.exists(category_id);
    
    logger.info('Category existence check result:', { category_id, categoryExists });
    
    if (!categoryExists) {
      throw new NotFoundError('Категория не найдена');
    }

    // Валидация бюджета
    if (budget_min > budget_max) {
      throw new ValidationError('Минимальный бюджет не может быть больше максимального');
    }

    // Создание задачи
    const task = await TaskRepository.create({
      title,
      description,
      category_id,
      poster_id: userId,
      budget_min,
      budget_max,
      deadline: deadline ? new Date(deadline) : undefined,
      location,
    });

    // Получение деталей задачи
    const taskWithDetails = await TaskRepository.findByIdWithDetails(task.id);
    
    if (!taskWithDetails) {
      throw new Error('Задача создана, но не найдена');
    }

    // Формирование ответа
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
