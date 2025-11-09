/**
 * Сервис для получения уведомлений пользователя
 */

import { NotificationRepository } from '../../repositories/notification.repository';

export class GetNotificationsService {
  /**
   * Получить уведомления пользователя
   */
  static async getNotifications(
    userId: string,
    options: {
      page?: number;
      limit?: number;
      unreadOnly?: boolean;
    } = {}
  ): Promise<any> {
    const { page = 1, limit = 20, unreadOnly = false } = options;
    const offset = (page - 1) * limit;

    const { notifications, total } = await NotificationRepository.findByUserId(
      userId,
      { limit, offset, unreadOnly }
    );

    const unreadCount = await NotificationRepository.getUnreadCount(userId);

    return {
      notifications: notifications.map((n) => ({
        id: n.id,
        type: n.type,
        title: n.title,
        message: n.message,
        relatedId: n.related_id,
        isRead: n.is_read,
        createdAt: n.created_at,
      })),
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
      unreadCount,
    };
  }
}
