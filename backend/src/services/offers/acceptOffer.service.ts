/**
 * Сервис принятия отклика
 */

import { pool } from '../../config/database';
import { OfferRepository } from '../../repositories/offer.repository';
import { TaskRepository } from '../../repositories/task.repository';
import { NotFoundError, ForbiddenError, ValidationError } from '../../utils/errors';
import { CreateNotificationService } from '../notifications/create-notification.service';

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

      // 6.1. Обновить статус отклика на 'accepted'
      await OfferRepository.updateStatusWithClient(client, offerId, 'accepted');

      // 6.2. Обновить статус задачи на 'in_progress' и назначить исполнителя
      await TaskRepository.updateStatusAndTaskerWithClient(
        client,
        task.id,
        'in_progress',
        offer.tasker_id
      );

      // 6.3. Отклонить все остальные отклики на эту задачу
      await OfferRepository.rejectOtherOffersWithClient(
        client,
        task.id,
        offerId,
        'Выбран другой исполнитель'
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

    // 8. Отправить уведомление исполнителю
    await CreateNotificationService.notifyOfferAccepted({
      taskerId: offer.tasker_id,
      taskTitle: task.title,
      taskId: task.id,
    }).catch(() => {});

    return updatedOffer;
  }
}
