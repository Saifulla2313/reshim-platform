/**
 * Маршруты для управления уведомлениями
 */

import { Router } from 'express';
import { GetNotificationsController } from '../../controllers/notifications/get-notifications.controller';
import { MarkAsReadController } from '../../controllers/notifications/mark-as-read.controller';
import { authenticate } from '../../middlewares/auth/authenticate.middleware';
import { validateUUID } from '../../middlewares/validation/validate-uuid.middleware';

const router = Router();

/**
 * GET /api/v1/notifications
 * Получить уведомления текущего пользователя
 * Protected endpoint - требуется аутентификация
 */
router.get('/', authenticate, GetNotificationsController.getNotifications);

/**
 * PATCH /api/v1/notifications/:id/read
 * Отметить уведомление как прочитанное
 * Protected endpoint - требуется аутентификация
 */
router.patch(
  '/:id/read',
  validateUUID('id'),
  authenticate,
  MarkAsReadController.markAsRead
);

/**
 * PATCH /api/v1/notifications/read-all
 * Отметить все уведомления как прочитанные
 * Protected endpoint - требуется аутентификация
 */
router.patch('/read-all', authenticate, MarkAsReadController.markAllAsRead);

export default router;
