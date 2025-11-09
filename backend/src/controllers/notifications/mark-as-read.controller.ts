/**
 * Контроллер для отметки уведомления как прочитанного
 */

import { Request, Response } from 'express';
import { MarkAsReadService } from '../../services/notifications/mark-as-read.service';
import { markAsReadValidator } from '../../validators/notifications/mark-as-read.validator';

export class MarkAsReadController {
  /**
   * Отметить уведомление как прочитанное
   */
  static async markAsRead(req: Request, res: Response): Promise<void> {
    try {
      const { error } = markAsReadValidator.validate({
        notificationId: req.params.id,
      });

      if (error) {
        res.status(400).json({
          success: false,
          message: error.details[0].message,
        });
        return;
      }

      const notificationId = req.params.id;
      const userId = (req as any).user.userId;

      const notification = await MarkAsReadService.markAsRead(
        notificationId,
        userId
      );

      res.status(200).json({
        success: true,
        data: notification,
        message: 'Уведомление отмечено как прочитанное',
      });
    } catch (error: any) {
      res.status(400).json({
        success: false,
        message: error.message || 'Ошибка при отметке уведомления',
        error: error.message,
      });
    }
  }

  /**
   * Отметить все уведомления как прочитанные
   */
  static async markAllAsRead(req: Request, res: Response): Promise<void> {
    try {
      const userId = (req as any).user.userId;

      await MarkAsReadService.markAllAsRead(userId);

      res.status(200).json({
        success: true,
        message: 'Все уведомления отмечены как прочитанные',
      });
    } catch (error: any) {
      res.status(400).json({
        success: false,
        message: error.message || 'Ошибка при отметке уведомлений',
        error: error.message,
      });
    }
  }
}
