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
   * Обновить задачу согласно бизнес-правилам
   * 
   * Правила:
   * 1. Только автор может редактировать задачу
   * 2. Нельзя редактировать задачу со статусом completed или cancelled
   * 3. Если статус in_progress - только описание и deadline
   * 4. Deadline можно только продлить, не сократить
   * 5. Нельзя изменить категорию после получения откликов
   * 6. Бюджет можно менять только если статус = open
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

    // Правило 2: Нельзя редактировать completed или cancelled
    if (task.status === 'completed' || task.status === 'cancelled') {
      throw new ForbiddenError('Нельзя редактировать завершенную или отмененную задачу');
    }

    // Правило 3 и 6: Ограничения для задач in_progress
    if (task.status === 'in_progress') {
      // Можно редактировать только описание и deadline
      const allowedFields = ['description', 'deadline'];
      const requestedFields = Object.keys(data);
      const forbiddenFields = requestedFields.filter(field => !allowedFields.includes(field));
      
      if (forbiddenFields.length > 0) {
        throw new ValidationError(
          `Для задачи в работе можно изменить только описание и дедлайн. ` +
          `Недопустимые поля: ${forbiddenFields.join(', ')}`
        );
      }
    }

    // Правило 4: Deadline можно только продлить
    if (data.deadline && task.deadline) {
      const newDeadline = new Date(data.deadline);
      const currentDeadline = new Date(task.deadline);
      
      if (newDeadline < currentDeadline) {
        throw new ValidationError('Дедлайн можно только продлить, но не сократить');
      }
    }

    // Правило 5: Нельзя изменить категорию если есть отклики
    if (data.category_id && task.offers_count > 0) {
      throw new ValidationError('Нельзя изменить категорию задачи после получения откликов');
    }

    // Проверка категории, если она изменяется
    if (data.category_id) {
      const categoryExists = await CategoryRepository.exists(data.category_id);
      if (!categoryExists) {
        throw new NotFoundError('Категория не найдена');
      }
    }

    // Валидация бюджета в зависимости от типа
    const budgetType = data.budget_type ?? task.budget_type;
    
    if (budgetType === 'fixed') {
      if (data.budget_min !== undefined || data.budget_max !== undefined) {
        const budgetMin = data.budget_min ?? (task.budget_min ? parseFloat(task.budget_min as any) : 0);
        const budgetMax = data.budget_max ?? (task.budget_max ? parseFloat(task.budget_max as any) : 0);
        
        if (budgetMin > budgetMax) {
          throw new ValidationError('Минимальный бюджет не может быть больше максимального');
        }
      }
    } else if (budgetType === 'hourly' && data.hourly_rate === undefined && !task.hourly_rate) {
      throw new ValidationError('Для почасовой оплаты необходимо указать ставку');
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
      budgetType: taskWithDetails.budget_type,
      budgetMin: taskWithDetails.budget_min ? parseFloat(taskWithDetails.budget_min as any) : undefined,
      budgetMax: taskWithDetails.budget_max ? parseFloat(taskWithDetails.budget_max as any) : undefined,
      hourlyRate: taskWithDetails.hourly_rate ? parseFloat(taskWithDetails.hourly_rate as any) : undefined,
      deadline: taskWithDetails.deadline,
      location: taskWithDetails.location,
      status: taskWithDetails.status,
      offersCount: taskWithDetails.offers_count,
      createdAt: taskWithDetails.created_at,
      updatedAt: taskWithDetails.updated_at,
    };
  }
}
