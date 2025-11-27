import { Router } from 'express';
import { getUploadUrlController } from '../../controllers/storage/get-upload-url.controller';
import { authenticate } from '../../middlewares/auth/authenticate.middleware';

const router = Router();

/**
 * @swagger
 * /storage/upload-url:
 *   post:
 *     summary: Получить presigned URL для загрузки файла
 *     tags: [Storage]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - contentType
 *             properties:
 *               contentType:
 *                 type: string
 *                 enum: [image/jpeg, image/png, image/gif, image/webp]
 *                 example: image/jpeg
 *     responses:
 *       200:
 *         description: URL для загрузки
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
 *                     uploadUrl:
 *                       type: string
 *                       description: Presigned URL для PUT запроса
 *                     objectPath:
 *                       type: string
 *                       description: Путь к объекту после загрузки
 *       400:
 *         description: Неверный contentType
 *       401:
 *         description: Не авторизован
 */
router.post('/upload-url', authenticate, getUploadUrlController);

export default router;
