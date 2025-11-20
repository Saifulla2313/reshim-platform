/**
 * Сервис для завершения задачи
 */

import { TaskRepository } from '../../repositories/task.repository';
import { CreateNotificationService } from '../notifications/create-notification.service';

export class CompleteTaskService {
  /**
   * Завершить задачу
   */
  static async completeTask(taskId: string, userId: string): Promise<any> {
    const task = await TaskRepository.findById(taskId);

    if (!task) {
      throw new Error('Задача не найдена');
    }

    const isOwner = await TaskRepository.isOwner(taskId, userId);
    if (!isOwner) {
      throw new Error('Только автор задачи может завершить её');
    }

    if (task.status !== 'in_progress') {
      throw new Error('Можно завершить только задачу со статусом "в работе"');
    }

    if (!task.assigned_tasker_id) {
      throw new Error('У задачи должен быть назначен исполнитель');
    }

    const completedTask = await TaskRepository.completeTask(taskId);

    await TaskRepository.incrementTaskerCompletedTasks(task.assigned_tasker_id);

    // Отправить уведомление исполнителю
    await CreateNotificationService.notifyTaskCompleted({
      taskerId: task.assigned_tasker_id,
      taskTitle: task.title,
      taskId: task.id,
    }).catch(() => {});

    return {
      id: completedTask.id,
      title: completedTask.title,
      description: completedTask.description,
      categoryId: completedTask.category_id,
      posterId: completedTask.poster_id,
      assignedTaskerId: completedTask.assigned_tasker_id,
      budgetType: completedTask.budget_type,
      budgetMin: completedTask.budget_min ? parseFloat(completedTask.budget_min.toString()) : undefined,
      budgetMax: completedTask.budget_max ? parseFloat(completedTask.budget_max.toString()) : undefined,
      hourlyRate: completedTask.hourly_rate ? parseFloat(completedTask.hourly_rate.toString()) : undefined,
      deadline: completedTask.deadline || null,
      location: completedTask.location || null,
      status: completedTask.status,
      offersCount: completedTask.offers_count,
      completedAt: completedTask.completed_at,
      cancelledAt: completedTask.cancelled_at,
      createdAt: completedTask.created_at,
      updatedAt: completedTask.updated_at,
    };
  }
}
