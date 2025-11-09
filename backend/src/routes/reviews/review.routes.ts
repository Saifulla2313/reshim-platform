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
 * POST /api/v1/reviews
 * Создать отзыв
 * Protected endpoint - требуется аутентификация
 */
router.post(
  '/',
  authenticate,
  createReviewValidator,
  handleValidation,
  createReviewController
);

/**
 * GET /api/v1/reviews/user/:userId
 * Получить отзывы пользователя с статистикой
 * Public endpoint
 */
router.get('/user/:userId', validateUUID('userId'), getUserReviewsController);

export default router;
