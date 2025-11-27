/**
 * Маршруты для управления отзывами
 */

import { Router } from 'express';
import { createReviewController } from '../../controllers/reviews/create-review.controller';
import { getUserReviewsController } from '../../controllers/reviews/get-user-reviews.controller';
import { handleValidation } from '../../middlewares/validation/handle-validation.middleware';
import { authenticate } from '../../middlewares/auth/authenticate.middleware';
import { validateUUID } from '../../middlewares/validation/validate-uuid.middleware';
import { createReviewValidator } from '../../validators/reviews/create-review.validator';

const router = Router();

/**
 * @swagger
 * /reviews:
 *   post:
 *     summary: Создать отзыв
 *     tags: [Reviews]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - task_id
 *               - offer_id
 *               - reviewee_id
 *               - rating
 *               - comment
 *             properties:
 *               task_id:
 *                 type: string
 *                 format: uuid
 *               offer_id:
 *                 type: string
 *                 format: uuid
 *               reviewee_id:
 *                 type: string
 *                 format: uuid
 *               rating:
 *                 type: integer
 *                 minimum: 1
 *                 maximum: 5
 *               comment:
 *                 type: string
 *                 minLength: 10
 *     responses:
 *       201:
 *         description: Отзыв создан
 *       400:
 *         description: Ошибка валидации
 *       401:
 *         description: Не авторизован
 *       409:
 *         description: Отзыв уже существует
 */
router.post(
  '/',
  authenticate,
  createReviewValidator,
  handleValidation,
  createReviewController
);

/**
 * @swagger
 * /reviews/user/{userId}:
 *   get:
 *     summary: Получить отзывы пользователя
 *     tags: [Reviews]
 *     parameters:
 *       - in: path
 *         name: userId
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
 *           default: 10
 *     responses:
 *       200:
 *         description: Список отзывов со статистикой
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
 *                     reviews:
 *                       type: array
 *                       items:
 *                         type: object
 *                         properties:
 *                           id:
 *                             type: string
 *                           rating:
 *                             type: integer
 *                           comment:
 *                             type: string
 *                           reviewer_name:
 *                             type: string
 *                           task_title:
 *                             type: string
 *                           created_at:
 *                             type: string
 *                     stats:
 *                       type: object
 *                       properties:
 *                         averageRating:
 *                           type: number
 *                         totalReviews:
 *                           type: integer
 *                         ratingDistribution:
 *                           type: object
 *                     pagination:
 *                       type: object
 *       404:
 *         description: Пользователь не найден
 */
router.get('/user/:userId', validateUUID('userId'), getUserReviewsController);

export default router;
