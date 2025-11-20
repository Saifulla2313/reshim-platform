/**
 * Сервис для отмены задачи
 */

import { TaskRepository } from '../../repositories/task.repository';
import { CreateNotificationService } from '../notifications/create-notification.service';

export class CancelTaskService {
  /**
   * Отменить задачу
   */
  static async cancelTask(taskId: string, userId: string, _reason?: string): Promise<any> {
    const task = await TaskRepository.findById(taskId);

    if (!task) {
      throw new Error('Задача не найдена');
    }

    const isOwner = await TaskRepository.isOwner(taskId, userId);
    if (!isOwner) {
      throw new Error('Только автор задачи может отменить её');
    }

    if (task.status === 'completed' || task.status === 'cancelled') {
      throw new Error('Нельзя отменить завершенную или уже отмененную задачу');
    }

    const cancelledTask = await TaskRepository.cancelTask(taskId);

    // Отправить уведомление исполнителю если задача была назначена
    if (task.assigned_tasker_id) {
      await CreateNotificationService.notifyTaskCancelled({
        taskerId: task.assigned_tasker_id,
        taskTitle: task.title,
        taskId: task.id,
      }).catch(() => {});
    }

    return {
      id: cancelledTask.id,
      title: cancelledTask.title,
      description: cancelledTask.description,
      categoryId: cancelledTask.category_id,
      posterId: cancelledTask.poster_id,
      assignedTaskerId: cancelledTask.assigned_tasker_id,
      budgetType: cancelledTask.budget_type,
      budgetMin: cancelledTask.budget_min ? parseFloat(cancelledTask.budget_min.toString()) : undefined,
      budgetMax: cancelledTask.budget_max ? parseFloat(cancelledTask.budget_max.toString()) : undefined,
      hourlyRate: cancelledTask.hourly_rate ? parseFloat(cancelledTask.hourly_rate.toString()) : undefined,
      deadline: cancelledTask.deadline || null,
      location: cancelledTask.location || null,
      status: cancelledTask.status,
      offersCount: cancelledTask.offers_count,
      completedAt: cancelledTask.completed_at,
      cancelledAt: cancelledTask.cancelled_at,
      createdAt: cancelledTask.created_at,
      updatedAt: cancelledTask.updated_at,
    };
  }
}
