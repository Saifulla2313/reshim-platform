/**
 * Маршруты для управления пользователями
 */

import { Router } from 'express';
import { getUserProfileController } from '../../controllers/users/get-user-profile.controller';
import { updateUserProfileController } from '../../controllers/users/update-user-profile.controller';
import { uploadAvatarController } from '../../controllers/users/upload-avatar.controller';
import { handleValidation } from '../../middlewares/validation/handle-validation.middleware';
import { authenticate } from '../../middlewares/auth/authenticate.middleware';
import { validateUUID } from '../../middlewares/validation/validate-uuid.middleware';
import { updateProfileValidator } from '../../validators/users/update-profile.validator';
import { uploadAvatar } from '../../middlewares/upload/upload.middleware';

const router = Router();

/**
 * GET /api/v1/users/:userId
 * Получить профиль пользователя по ID
 * Public endpoint
 */
router.get('/:userId', validateUUID('userId'), getUserProfileController);

/**
 * PUT /api/v1/users/profile
 * Обновить свой профиль
 * Protected endpoint - требуется аутентификация
 */
router.put(
  '/profile',
  authenticate,
  updateProfileValidator,
  handleValidation,
  updateUserProfileController
);

/**
 * POST /api/v1/users/avatar
 * Загрузить аватар
 * Protected endpoint - требуется аутентификация
 */
router.post(
  '/avatar',
  authenticate,
  uploadAvatar,
  uploadAvatarController
);

export default router;
