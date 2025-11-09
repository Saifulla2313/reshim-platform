/**
 * Контроллер для получения уведомлений
 */

import { Request, Response } from 'express';
import { GetNotificationsService } from '../../services/notifications/get-notifications.service';

export class GetNotificationsController {
  /**
   * Получить уведомления пользователя
   */
  static async getNotifications(req: Request, res: Response): Promise<void> {
    try {
      const userId = (req as any).user.userId;
      const page = parseInt(req.query.page as string) || 1;
      const limit = parseInt(req.query.limit as string) || 20;
      const unreadOnly = req.query.unreadOnly === 'true';

      const result = await GetNotificationsService.getNotifications(userId, {
        page,
        limit,
        unreadOnly,
      });

      res.status(200).json({
        success: true,
        data: result,
      });
    } catch (error: any) {
      res.status(400).json({
        success: false,
        message: error.message || 'Ошибка при получении уведомлений',
        error: error.message,
      });
    }
  }
}
