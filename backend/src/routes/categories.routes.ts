/**
 * Routes для категорий
 */

import { Router } from 'express';
import { listCategoriesController } from '../controllers/categories/list-categories.controller';

const router = Router();

// GET /api/v1/categories - Получить все категории
router.get('/', listCategoriesController);

export default router;
