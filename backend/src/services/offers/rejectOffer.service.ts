/**
 * Сервис отклонения отклика
 */

import { OfferRepository } from '../../repositories/offer.repository';
import { TaskRepository } from '../../repositories/task.repository';
import { NotFoundError, ForbiddenError, ValidationError } from '../../utils/errors';
import { RejectOfferRequestDto } from '../../types/offers/offer.request.dto';
import { CreateNotificationService } from '../notifications/create-notification.service';

export class RejectOfferService {
  static async execute(
    offerId: string,
    requesterId: string,
    data?: RejectOfferRequestDto
  ) {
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
      throw new ForbiddenError('Только автор задачи может отклонять отклики');
    }

    // 4. Проверить статус отклика
    if (offer.status !== 'pending') {
      throw new ValidationError('Можно отклонить только отклик в статусе "ожидает"');
    }

    // 5. Обновить статус
    const updatedOffer = await OfferRepository.updateStatus(
      offerId,
      'rejected',
      {
        rejection_reason: data?.rejection_reason,
      }
    );

    // 6. Получить полные данные
    const offerWithTasker = await OfferRepository.findByIdWithTasker(updatedOffer.id);

    // 7. Отправить уведомление исполнителю
    await CreateNotificationService.notifyOfferRejected({
      taskerId: offer.tasker_id,
      taskTitle: task.title,
      taskId: task.id,
    }).catch(() => {});

    return offerWithTasker;
  }
}
