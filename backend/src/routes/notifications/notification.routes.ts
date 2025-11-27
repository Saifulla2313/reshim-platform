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
 * @swagger
 * /notifications:
 *   get:
 *     summary: Получить уведомления пользователя
 *     tags: [Notifications]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           default: 1
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           default: 20
 *     responses:
 *       200:
 *         description: Список уведомлений
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 data:
 *                   type: object
 *                   properties:
 *                     notifications:
 *                       type: array
 *                       items:
 *                         type: object
 *                         properties:
 *                           id:
 *                             type: string
 *                           type:
 *                             type: string
 *                             enum: [new_offer, offer_accepted, offer_rejected, task_completed, new_review, new_message]
 *                           title:
 *                             type: string
 *                           message:
 *                             type: string
 *                           is_read:
 *                             type: boolean
 *                           created_at:
 *                             type: string
 *                     unreadCount:
 *                       type: integer
 *                     pagination:
 *                       type: object
 *       401:
 *         description: Не авторизован
 */
router.get('/', authenticate, GetNotificationsController.getNotifications);

/**
 * @swagger
 * /notifications/{id}/read:
 *   patch:
 *     summary: Отметить уведомление как прочитанное
 *     tags: [Notifications]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *     responses:
 *       200:
 *         description: Уведомление отмечено как прочитанное
 *       401:
 *         description: Не авторизован
 *       404:
 *         description: Уведомление не найдено
 */
router.patch(
  '/:id/read',
  validateUUID('id'),
  authenticate,
  MarkAsReadController.markAsRead
);

/**
 * @swagger
 * /notifications/read-all:
 *   patch:
 *     summary: Отметить все уведомления как прочитанные
 *     tags: [Notifications]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Все уведомления отмечены как прочитанные
 *       401:
 *         description: Не авторизован
 */
router.patch('/read-all', authenticate, MarkAsReadController.markAllAsRead);

export default router;
