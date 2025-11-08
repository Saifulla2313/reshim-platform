/**
 * Маршруты для управления откликами
 */

import { Router } from 'express';
import { createOfferController } from '../../controllers/offers/create-offer.controller';
import { getTaskOffersController } from '../../controllers/offers/get-task-offers.controller';
import { getMyOffersController } from '../../controllers/offers/get-my-offers.controller';
import { acceptOfferController } from '../../controllers/offers/accept-offer.controller';
import { rejectOfferController } from '../../controllers/offers/reject-offer.controller';
import { authenticate } from '../../middlewares/auth/authenticate.middleware';
import { validateUUID } from '../../middlewares/validation/validate-uuid.middleware';
import { handleValidation } from '../../middlewares/validation/handle-validation.middleware';
import { createOfferValidator, rejectOfferValidator } from '../../validators/offer.validator';

const router = Router();

/**
 * POST /api/v1/tasks/:taskId/offers
 * Создать отклик на задачу
 * Protected endpoint - требуется аутентификация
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
 * GET /api/v1/tasks/:taskId/offers
 * Получить отклики на задачу (только для автора задачи)
 * Protected endpoint - требуется аутентификация
 */
router.get(
  '/tasks/:taskId/offers',
  validateUUID('taskId'),
  authenticate,
  getTaskOffersController
);

/**
 * GET /api/v1/offers/my
 * Получить мои отклики
 * Protected endpoint - требуется аутентификация
 */
router.get('/offers/my', authenticate, getMyOffersController);

/**
 * POST /api/v1/offers/:offerId/accept
 * Принять отклик
 * Protected endpoint - требуется аутентификация (только автор задачи)
 */
router.post(
  '/offers/:offerId/accept',
  validateUUID('offerId'),
  authenticate,
  acceptOfferController
);

/**
 * POST /api/v1/offers/:offerId/reject
 * Отклонить отклик
 * Protected endpoint - требуется аутентификация (только автор задачи)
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
