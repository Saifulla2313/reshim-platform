/**
 * Сервис получения списка задач
 */

import { TaskRepository } from '../../repositories/task.repository';
import { TaskFilterQueryDto } from '../../types/tasks/task.request.dto';
import { TaskListResponseDto, TaskResponseDto } from '../../types/tasks/task.response.dto';

export class ListTasksService {
  /**
   * Получить список задач с фильтрацией и пагинацией
   */
  static async listTasks(filters: TaskFilterQueryDto): Promise<TaskListResponseDto> {
    const page = filters.page || 1;
    const limit = Math.min(filters.limit || 10, 50); // Максимум 50 задач за раз

    const { tasks, total } = await TaskRepository.findAll({
      category_id: filters.category_id,
      status: filters.status,
      min_budget: filters.min_budget,
      max_budget: filters.max_budget,
      location: filters.location,
      search: filters.search,
      sort_by: filters.sort_by,
      sort_order: filters.sort_order,
      page,
      limit,
    });

    const tasksDto: TaskResponseDto[] = tasks.map(task => ({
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
    }));

    return {
      tasks: tasksDto,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    };
  }
}
