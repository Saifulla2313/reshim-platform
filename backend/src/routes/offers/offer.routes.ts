/**
 * Маршруты для управления откликами
 */

import { Router } from 'express';
import { createOfferController } from '../../controllers/offers/create-offer.controller';
import { getTaskOffersController } from '../../controllers/offers/get-task-offers.controller';
import { getMyOffersController } from '../../controllers/offers/get-my-offers.controller';
import { getOffersForMyTasksController } from '../../controllers/offers/get-offers-for-my-tasks.controller';
import { acceptOfferController } from '../../controllers/offers/accept-offer.controller';
import { rejectOfferController } from '../../controllers/offers/reject-offer.controller';
import { authenticate } from '../../middlewares/auth/authenticate.middleware';
import { validateUUID } from '../../middlewares/validation/validate-uuid.middleware';
import { handleValidation } from '../../middlewares/validation/handle-validation.middleware';
import { createOfferValidator, rejectOfferValidator } from '../../validators/offer.validator';

const router = Router();

/**
 * @swagger
 * /tasks/{taskId}/offers:
 *   post:
 *     summary: Создать отклик на задачу
 *     tags: [Offers]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: taskId
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *         description: ID задачи
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - message
 *               - proposed_price
 *             properties:
 *               message:
 *                 type: string
 *                 minLength: 20
 *                 example: Готов выполнить задачу качественно и в срок
 *               proposed_price:
 *                 type: number
 *                 minimum: 1
 *                 example: 15000
 *     responses:
 *       201:
 *         description: Отклик создан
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
 *                     tasker_id:
 *                       type: string
 *                     message:
 *                       type: string
 *                     proposed_price:
 *                       type: number
 *                     status:
 *                       type: string
 *                       enum: [pending, accepted, rejected]
 *       400:
 *         description: Ошибка валидации
 *       401:
 *         description: Не авторизован
 *       409:
 *         description: Отклик уже существует
 */
router.post(
  '/tasks/:taskId/offers',
  validateUUID('taskId'),
  authenticate,
  createOfferValidator,
  handleValidation,
  createOfferController
);

/**
 * @swagger
 * /tasks/{taskId}/offers:
 *   get:
 *     summary: Получить отклики на задачу
 *     description: Доступно только автору задачи
 *     tags: [Offers]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: taskId
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *     responses:
 *       200:
 *         description: Список откликов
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
 *                       tasker_id:
 *                         type: string
 *                       tasker_name:
 *                         type: string
 *                       tasker_rating:
 *                         type: number
 *                       message:
 *                         type: string
 *                       proposed_price:
 *                         type: number
 *                       status:
 *                         type: string
 *                       created_at:
 *                         type: string
 *       401:
 *         description: Не авторизован
 *       403:
 *         description: Доступ запрещен
 *       404:
 *         description: Задача не найдена
 */
router.get(
  '/tasks/:taskId/offers',
  validateUUID('taskId'),
  authenticate,
  getTaskOffersController
);

/**
 * @swagger
 * /offers/my:
 *   get:
 *     summary: Получить мои отклики
 *     tags: [Offers]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: status
 *         schema:
 *           type: string
 *           enum: [pending, accepted, rejected]
 *         description: Фильтр по статусу
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           default: 1
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           default: 10
 *     responses:
 *       200:
 *         description: Список моих откликов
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
 *                       message:
 *                         type: string
 *                       proposed_price:
 *                         type: number
 *                       status:
 *                         type: string
 *                       created_at:
 *                         type: string
 *       401:
 *         description: Не авторизован
 */
router.get('/offers/my', authenticate, getMyOffersController);

/**
 * @swagger
 * /offers/for-my-tasks:
 *   get:
 *     summary: Получить отклики на мои задачи (для заказчика)
 *     tags: [Offers]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: status
 *         schema:
 *           type: string
 *           enum: [pending, accepted, rejected]
 *         description: Фильтр по статусу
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
 *         description: Список откликов на задачи пользователя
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
 *                     offers:
 *                       type: array
 *                       items:
 *                         type: object
 *                         properties:
 *                           id:
 *                             type: string
 *                           task_id:
 *                             type: string
 *                           task_title:
 *                             type: string
 *                           task_category:
 *                             type: string
 *                           task_location:
 *                             type: string
 *                           tasker_id:
 *                             type: string
 *                           tasker_name:
 *                             type: string
 *                           tasker_avatar:
 *                             type: string
 *                           tasker_rating:
 *                             type: number
 *                           tasker_reviews_count:
 *                             type: integer
 *                           tasker_completed_tasks:
 *                             type: integer
 *                           proposed_price:
 *                             type: number
 *                           message:
 *                             type: string
 *                           estimated_time:
 *                             type: string
 *                           status:
 *                             type: string
 *                           created_at:
 *                             type: string
 *                     pagination:
 *                       type: object
 *                       properties:
 *                         page:
 *                           type: integer
 *                         limit:
 *                           type: integer
 *                         total:
 *                           type: integer
 *                         totalPages:
 *                           type: integer
 *       401:
 *         description: Не авторизован
 */
router.get('/offers/for-my-tasks', authenticate, getOffersForMyTasksController);

/**
 * @swagger
 * /offers/{offerId}/accept:
 *   post:
 *     summary: Принять отклик
 *     description: Доступно только автору задачи
 *     tags: [Offers]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: offerId
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *     responses:
 *       200:
 *         description: Отклик принят
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 message:
 *                   type: string
 *                 data:
 *                   type: object
 *       400:
 *         description: Отклик уже обработан
 *       401:
 *         description: Не авторизован
 *       403:
 *         description: Доступ запрещен
 *       404:
 *         description: Отклик не найден
 */
router.post(
  '/offers/:offerId/accept',
  validateUUID('offerId'),
  authenticate,
  acceptOfferController
);

/**
 * @swagger
 * /offers/{offerId}/reject:
 *   post:
 *     summary: Отклонить отклик
 *     description: Доступно только автору задачи
 *     tags: [Offers]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: offerId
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
 *               rejection_reason:
 *                 type: string
 *                 example: Выбран другой исполнитель
 *     responses:
 *       200:
 *         description: Отклик отклонен
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 message:
 *                   type: string
 *       400:
 *         description: Отклик уже обработан
 *       401:
 *         description: Не авторизован
 *       403:
 *         description: Доступ запрещен
 *       404:
 *         description: Отклик не найден
 */
router.post(
  '/offers/:offerId/reject',
  validateUUID('offerId'),
  authenticate,
  rejectOfferValidator,
  handleValidation,
  rejectOfferController
);

export default router;
