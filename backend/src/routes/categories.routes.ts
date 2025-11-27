/**
 * Routes для категорий
 */

import { Router } from 'express';
import { listCategoriesController } from '../controllers/categories/list-categories.controller';

const router = Router();

/**
 * @swagger
 * /categories:
 *   get:
 *     summary: Получить список всех категорий
 *     tags: [Categories]
 *     responses:
 *       200:
 *         description: Список категорий
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 data:
 *                   type: array
 *                   items:
 *                     type: object
 *                     properties:
 *                       id:
 *                         type: string
 *                         format: uuid
 *                       name:
 *                         type: string
 *                         example: Ремонт и строительство
 *                       icon:
 *                         type: string
 *                         example: hammer
 *                       slug:
 *                         type: string
 *                         example: remont
 */
router.get('/', listCategoriesController);

export default router;
