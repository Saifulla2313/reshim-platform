/**
 * Маршруты для чата и переписок
 */

import { Router } from 'express';
import { chatController } from '../../controllers/chat/chat.controller';
import { authenticate } from '../../middlewares/auth/authenticate.middleware';
import { validateUUID } from '../../middlewares/validation/validate-uuid.middleware';

const router = Router();

/**
 * @swagger
 * /chat/conversations:
 *   get:
 *     summary: Получить список переписок пользователя
 *     tags: [Chat]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Список переписок
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 data:
 *                   type: array
 *                   items:
 *                     type: object
 *                     properties:
 *                       id:
 *                         type: string
 *                       task_id:
 *                         type: string
 *                       task_title:
 *                         type: string
 *                       participant_id:
 *                         type: string
 *                       participant_name:
 *                         type: string
 *                       participant_avatar:
 *                         type: string
 *                       last_message:
 *                         type: string
 *                       last_message_at:
 *                         type: string
 *                       unread_count:
 *                         type: integer
 *       401:
 *         description: Не авторизован
 */
router.get('/conversations', authenticate, chatController.getUserConversations);

/**
 * @swagger
 * /chat/conversations/unread:
 *   get:
 *     summary: Получить количество непрочитанных сообщений
 *     tags: [Chat]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Счётчик непрочитанных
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
 *                     unread_count:
 *                       type: integer
 *       401:
 *         description: Не авторизован
 */
router.get('/conversations/unread', authenticate, chatController.getUnreadCount);

/**
 * @swagger
 * /chat/conversations/{conversationId}:
 *   get:
 *     summary: Получить детали переписки
 *     tags: [Chat]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: conversationId
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *     responses:
 *       200:
 *         description: Детали переписки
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
 *                     id:
 *                       type: string
 *                     task_id:
 *                       type: string
 *                     task_title:
 *                       type: string
 *                     participant:
 *                       type: object
 *                       properties:
 *                         id:
 *                           type: string
 *                         name:
 *                           type: string
 *                         avatar:
 *                           type: string
 *       401:
 *         description: Не авторизован
 *       404:
 *         description: Переписка не найдена
 */
router.get('/conversations/:conversationId', authenticate, validateUUID('conversationId'), chatController.getConversation);

/**
 * @swagger
 * /chat/conversations/{conversationId}/messages:
 *   get:
 *     summary: Получить сообщения переписки
 *     tags: [Chat]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: conversationId
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           default: 1
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           default: 50
 *     responses:
 *       200:
 *         description: Список сообщений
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
 *                     messages:
 *                       type: array
 *                       items:
 *                         type: object
 *                         properties:
 *                           id:
 *                             type: string
 *                           sender_id:
 *                             type: string
 *                           content:
 *                             type: string
 *                           is_read:
 *                             type: boolean
 *                           created_at:
 *                             type: string
 *                     pagination:
 *                       type: object
 *       401:
 *         description: Не авторизован
 *       404:
 *         description: Переписка не найдена
 */
router.get('/conversations/:conversationId/messages', authenticate, validateUUID('conversationId'), chatController.getMessages);

/**
 * @swagger
 * /chat/conversations/{conversationId}/messages:
 *   post:
 *     summary: Отправить сообщение
 *     tags: [Chat]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: conversationId
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - content
 *             properties:
 *               content:
 *                 type: string
 *                 minLength: 1
 *                 maxLength: 5000
 *                 example: Здравствуйте! Готов приступить к работе.
 *     responses:
 *       201:
 *         description: Сообщение отправлено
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
 *                     id:
 *                       type: string
 *                     content:
 *                       type: string
 *                     created_at:
 *                       type: string
 *       400:
 *         description: Ошибка валидации
 *       401:
 *         description: Не авторизован
 *       404:
 *         description: Переписка не найдена
 */
router.post('/conversations/:conversationId/messages', authenticate, validateUUID('conversationId'), chatController.sendMessage);

/**
 * @swagger
 * /chat/conversations/{conversationId}/read:
 *   post:
 *     summary: Отметить сообщения как прочитанные
 *     tags: [Chat]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: conversationId
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *     responses:
 *       200:
 *         description: Сообщения отмечены как прочитанные
 *       401:
 *         description: Не авторизован
 *       404:
 *         description: Переписка не найдена
 */
router.post('/conversations/:conversationId/read', authenticate, validateUUID('conversationId'), chatController.markAsRead);

/**
 * @swagger
 * /chat/tasks/{taskId}/conversations:
 *   post:
 *     summary: Начать переписку по задаче
 *     tags: [Chat]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: taskId
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *     requestBody:
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               message:
 *                 type: string
 *                 example: Здравствуйте! Интересует ваша задача.
 *     responses:
 *       201:
 *         description: Переписка создана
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
 *                     conversation_id:
 *                       type: string
 *       400:
 *         description: Нельзя начать переписку с самим собой
 *       401:
 *         description: Не авторизован
 *       404:
 *         description: Задача не найдена
 *       409:
 *         description: Переписка уже существует
 */
router.post('/tasks/:taskId/conversations', authenticate, validateUUID('taskId'), chatController.startConversation);

export default router;
