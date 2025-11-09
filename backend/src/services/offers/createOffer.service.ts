/**
 * Сервис создания отклика
 */

import { OfferRepository } from '../../repositories/offer.repository';
import { TaskRepository } from '../../repositories/task.repository';
import { UserRepository } from '../../repositories/user.repository';
import { ValidationError, ForbiddenError, NotFoundError } from '../../utils/errors';
import { CreateOfferRequestDto } from '../../types/offers/offer.request.dto';
import { CreateNotificationService } from '../notifications/create-notification.service';

export class CreateOfferService {
  static async execute(
    taskId: string,
    taskerId: string,
    data: CreateOfferRequestDto
  ) {
    // 1. Проверить существование задачи
    const task = await TaskRepository.findById(taskId);
    if (!task) {
      throw new NotFoundError('Задача не найдена');
    }

    // 2. Нельзя откликнуться на свою задачу
    if (task.poster_id === taskerId) {
      throw new ForbiddenError('Нельзя откликнуться на свою задачу');
    }

    // 3. Проверить статус задачи (только open)
    if (task.status !== 'open') {
      throw new ValidationError('Можно откликнуться только на открытые задачи');
    }

    // 4. Проверить не откликался ли уже
    const exists = await OfferRepository.existsByTaskAndTasker(taskId, taskerId);
    if (exists) {
      throw new ValidationError('Вы уже откликнулись на эту задачу');
    }

    // 5. Валидация данных
    if (data.price <= 0) {
      throw new ValidationError('Цена должна быть больше 0');
    }

    if (data.description.length < 20) {
      throw new ValidationError('Описание должно содержать минимум 20 символов');
    }

    // 6. Создать отклик
    const offer = await OfferRepository.create({
      task_id: taskId,
      tasker_id: taskerId,
      price: data.price,
      description: data.description,
      estimated_time: data.estimated_time,
    });

    // 7. Получить полные данные отклика с информацией об исполнителе
    const offerWithTasker = await OfferRepository.findByIdWithTasker(offer.id);

    // 8. Отправить уведомление автору задачи
    const tasker = await UserRepository.findById(taskerId);
    if (tasker) {
      await CreateNotificationService.notifyNewOffer({
        taskOwnerId: task.poster_id,
        taskTitle: task.title,
        taskerName: tasker.name,
        taskId: task.id,
      }).catch(() => {});
    }

    return offerWithTasker;
  }
}
