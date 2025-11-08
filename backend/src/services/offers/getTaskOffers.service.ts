/**
 * Сервис получения откликов на задачу
 */

import { OfferRepository } from '../../repositories/offer.repository';
import { TaskRepository } from '../../repositories/task.repository';
import { NotFoundError, ForbiddenError } from '../../utils/errors';

export class GetTaskOffersService {
  static async execute(taskId: string, requesterId: string) {
    // 1. Проверить существование задачи
    const task = await TaskRepository.findById(taskId);
    if (!task) {
      throw new NotFoundError('Задача не найдена');
    }

    // 2. Проверить что запрашивает автор задачи
    if (task.poster_id !== requesterId) {
      throw new ForbiddenError('Только автор задачи может просматривать отклики');
    }

    // 3. Получить все отклики
    const offers = await OfferRepository.findByTaskId(taskId);

    return offers;
  }
}
