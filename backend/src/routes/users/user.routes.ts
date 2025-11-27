/**
 * Маршруты для управления пользователями
 */

import { Router } from 'express';
import { getUserProfileController } from '../../controllers/users/get-user-profile.controller';
import { updateUserProfileController } from '../../controllers/users/update-user-profile.controller';
import { uploadAvatarController } from '../../controllers/users/upload-avatar.controller';
import { updateAvatarUrlController } from '../../controllers/users/update-avatar-url.controller';
import { handleValidation } from '../../middlewares/validation/handle-validation.middleware';
import { authenticate } from '../../middlewares/auth/authenticate.middleware';
import { validateUUID } from '../../middlewares/validation/validate-uuid.middleware';
import { updateProfileValidator } from '../../validators/users/update-profile.validator';
import { uploadAvatar } from '../../middlewares/upload/upload.middleware';

const router = Router();

/**
 * @swagger
 * /users/{userId}:
 *   get:
 *     summary: Получить профиль пользователя
 *     tags: [Users]
 *     parameters:
 *       - in: path
 *         name: userId
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *         description: ID пользователя
 *     responses:
 *       200:
 *         description: Профиль пользователя
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 data:
 *                   type: object
 *                   properties:
 *                     id:
 *                       type: string
 *                     full_name:
 *                       type: string
 *                     email:
 *                       type: string
 *                     bio:
 *                       type: string
 *                     phone:
 *                       type: string
 *                     location:
 *                       type: string
 *                     role:
 *                       type: string
 *                       enum: [poster, tasker, both]
 *                     rating:
 *                       type: number
 *                     reviews_count:
 *                       type: number
 *                     completed_tasks:
 *                       type: number
 *                     avatar_url:
 *                       type: string
 *                     created_at:
 *                       type: string
 *       404:
 *         description: Пользователь не найден
 */
router.get('/:userId', validateUUID('userId'), getUserProfileController);

/**
 * @swagger
 * /users/profile:
 *   put:
 *     summary: Обновить свой профиль
 *     tags: [Users]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               full_name:
 *                 type: string
 *                 minLength: 2
 *                 example: Иван Иванов
 *               bio:
 *                 type: string
 *                 maxLength: 500
 *                 example: Профессиональный мастер по ремонту
 *               phone:
 *                 type: string
 *                 example: +7 999 123-45-67
 *               location:
 *                 type: string
 *                 example: Москва
 *               role:
 *                 type: string
 *                 enum: [poster, tasker, both]
 *     responses:
 *       200:
 *         description: Профиль обновлен
 *       400:
 *         description: Ошибка валидации
 *       401:
 *         description: Не авторизован
 */
router.put(
  '/profile',
  authenticate,
  updateProfileValidator,
  handleValidation,
  updateUserProfileController
);

/**
 * @swagger
 * /users/avatar:
 *   post:
 *     summary: Загрузить аватар
 *     tags: [Users]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             properties:
 *               avatar:
 *                 type: string
 *                 format: binary
 *                 description: Изображение (jpeg, png, gif, webp, до 5MB)
 *     responses:
 *       200:
 *         description: Аватар загружен
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 data:
 *                   type: object
 *                   properties:
 *                     avatarUrl:
 *                       type: string
 *                       example: /uploads/avatars/abc123.jpg
 *       400:
 *         description: Неверный формат файла или превышен размер
 *       401:
 *         description: Не авторизован
 */
router.post(
  '/avatar',
  authenticate,
  uploadAvatar,
  uploadAvatarController
);

/**
 * @swagger
 * /users/avatar:
 *   put:
 *     summary: Обновить URL аватара (после загрузки через presigned URL)
 *     tags: [Users]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - avatarUrl
 *             properties:
 *               avatarUrl:
 *                 type: string
 *                 example: /objects/avatars/user-id-timestamp.jpg
 *                 description: Путь к аватару в Object Storage
 *     responses:
 *       200:
 *         description: Аватар обновлен
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 data:
 *                   type: object
 *                   properties:
 *                     avatarUrl:
 *                       type: string
 *       400:
 *         description: Некорректный URL
 *       401:
 *         description: Не авторизован
 */
router.put(
  '/avatar',
  authenticate,
  updateAvatarUrlController
);

export default router;
