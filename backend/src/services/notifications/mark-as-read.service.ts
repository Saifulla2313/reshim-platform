/**
 * Сервис для отметки уведомления как прочитанного
 */

import { NotificationRepository } from '../../repositories/notification.repository';

export class MarkAsReadService {
  /**
   * Отметить уведомление как прочитанное
   */
  static async markAsRead(notificationId: string, userId: string): Promise<any> {
    const notification = await NotificationRepository.findById(notificationId);

    if (!notification) {
      throw new Error('Уведомление не найдено');
    }

    if (notification.user_id !== userId) {
      throw new Error('Вы не можете отметить чужое уведомление');
    }

    if (notification.is_read) {
      throw new Error('Уведомление уже прочитано');
    }

    const updatedNotification = await NotificationRepository.markAsRead(notificationId);

    return {
      id: updatedNotification.id,
      type: updatedNotification.type,
      title: updatedNotification.title,
      message: updatedNotification.message,
      relatedId: updatedNotification.related_id,
      isRead: updatedNotification.is_read,
      createdAt: updatedNotification.created_at,
    };
  }

  /**
   * Отметить все уведомления как прочитанные
   */
  static async markAllAsRead(userId: string): Promise<void> {
    await NotificationRepository.markAllAsRead(userId);
  }
}
