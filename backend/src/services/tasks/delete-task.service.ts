/**
 * Сервис удаления задачи
 */

import { TaskRepository } from '../../repositories/task.repository';
import { NotFoundError, ForbiddenError, ValidationError } from '../../utils/errors';
import { pool } from '../../config/database';

export class DeleteTaskService {
  /**
   * Удалить задачу согласно бизнес-правилам
   * 
   * Правила:
   * 1. Только автор может удалить задачу
   * 2. Можно удалить только задачу со статусом open
   * 3. Если есть отклики - задача переводится в cancelled (не удаляется)
   * 4. При удалении задача помечается неактивной (is_active = false)
   */
  static async deleteTask(taskId: string, userId: string): Promise<{ cancelled: boolean }> {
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

    // Правило 2: Можно удалить только open задачу
    if (task.status !== 'open') {
      throw new ValidationError(
        `Нельзя удалить задачу со статусом "${task.status}". ` +
        `Удалить можно только задачи со статусом "open"`
      );
    }

    // Правило 3: Если есть отклики - переводим в cancelled
    if (task.offers_count > 0) {
      const query = `
        UPDATE tasks 
        SET status = 'cancelled', 
            updated_at = NOW()
        WHERE id = $1
      `;
      
      await pool.query(query, [taskId]);
      
      return { cancelled: true };
    }

    // Правило 4: Soft delete - помечаем неактивной
    const query = `
      UPDATE tasks 
      SET is_active = false,
          updated_at = NOW()
      WHERE id = $1
    `;
    
    await pool.query(query, [taskId]);
    
    return { cancelled: false };
  }
}
