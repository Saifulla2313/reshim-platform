/**
 * Сервис принятия отклика
 */

import { pool } from '../../config/database';
import { OfferRepository } from '../../repositories/offer.repository';
import { TaskRepository } from '../../repositories/task.repository';
import { NotFoundError, ForbiddenError, ValidationError } from '../../utils/errors';

export class AcceptOfferService {
  static async execute(offerId: string, requesterId: string) {
    // 1. Найти отклик
    const offer = await OfferRepository.findById(offerId);
    if (!offer) {
      throw new NotFoundError('Отклик не найден');
    }

    // 2. Найти задачу
    const task = await TaskRepository.findById(offer.task_id);
    if (!task) {
      throw new NotFoundError('Задача не найдена');
    }

    // 3. Проверить что запрашивает автор задачи
    if (task.poster_id !== requesterId) {
      throw new ForbiddenError('Только автор задачи может принимать отклики');
    }

    // 4. Проверить статус отклика
    if (offer.status !== 'pending') {
      throw new ValidationError('Можно принять только отклик в статусе "ожидает"');
    }

    // 5. Проверить статус задачи
    if (task.status !== 'open') {
      throw new ValidationError('Можно принять отклик только на открытую задачу');
    }

    // 6. Выполнить транзакцию
    const client = await pool.connect();
    try {
      await client.query('BEGIN');

      // 6.1. Обновить статус отклика
      await client.query(
        `UPDATE offers 
         SET status = 'accepted', accepted_at = NOW(), updated_at = NOW() 
         WHERE id = $1`,
        [offerId]
      );

      // 6.2. Обновить задачу
      await client.query(
        `UPDATE tasks 
         SET status = 'in_progress', assigned_tasker_id = $1, updated_at = NOW() 
         WHERE id = $2`,
        [offer.tasker_id, task.id]
      );

      // 6.3. Отклонить остальные отклики
      await client.query(
        `UPDATE offers 
         SET status = 'rejected', 
             rejected_at = NOW(), 
             rejection_reason = 'Выбран другой исполнитель',
             updated_at = NOW()
         WHERE task_id = $1 AND id != $2 AND status = 'pending'`,
        [task.id, offerId]
      );

      await client.query('COMMIT');
    } catch (error) {
      await client.query('ROLLBACK');
      throw error;
    } finally {
      client.release();
    }

    // 7. Получить обновленный отклик
    const updatedOffer = await OfferRepository.findByIdWithTasker(offerId);

    return updatedOffer;
  }
}
