/**
 * Сервис удаления задачи
 */

import { TaskRepository } from '../../repositories/task.repository';
import { NotFoundError, ForbiddenError } from '../../utils/errors';

export class DeleteTaskService {
  /**
   * Удалить задачу
   */
  static async deleteTask(taskId: string, userId: string): Promise<void> {
    // Проверка существования задачи
    const task = await TaskRepository.findById(taskId);
    if (!task) {
      throw new NotFoundError('Задача не найдена');
    }

    // Проверка прав доступа
    const isOwner = await TaskRepository.isOwner(taskId, userId);
    if (!isOwner) {
      throw new ForbiddenError('Нет прав для удаления этой задачи');
    }

    // Удаление задачи
    await TaskRepository.delete(taskId);
  }
}
