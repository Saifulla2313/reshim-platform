/**
 * Маршруты для управления задачами
 */

import { Router } from 'express';
import { createTaskController } from '../../controllers/tasks/create-task.controller';
import { getTaskController } from '../../controllers/tasks/get-task.controller';
import { listTasksController } from '../../controllers/tasks/list-tasks.controller';
import { updateTaskController } from '../../controllers/tasks/update-task.controller';
import { deleteTaskController } from '../../controllers/tasks/delete-task.controller';
import { validateRequest } from '../../middlewares/validation/validate-request.middleware';
import { authenticateToken } from '../../middlewares/auth/authenticate.middleware';
import { createTaskSchema } from '../../validators/tasks/create-task.validator';
import { updateTaskSchema } from '../../validators/tasks/update-task.validator';

const router = Router();

/**
 * GET /api/v1/tasks
 * Получить список задач с фильтрацией и пагинацией
 * Public endpoint
 */
router.get('/', listTasksController);

/**
 * GET /api/v1/tasks/:id
 * Получить задачу по ID
 * Public endpoint
 */
router.get('/:id', getTaskController);

/**
 * POST /api/v1/tasks
 * Создать новую задачу
 * Protected endpoint - требуется аутентификация
 */
router.post(
  '/',
  authenticateToken,
  validateRequest(createTaskSchema),
  createTaskController
);

/**
 * PUT /api/v1/tasks/:id
 * Обновить задачу
 * Protected endpoint - требуется аутентификация и владение задачей
 */
router.put(
  '/:id',
  authenticateToken,
  validateRequest(updateTaskSchema),
  updateTaskController
);

/**
 * DELETE /api/v1/tasks/:id
 * Удалить задачу
 * Protected endpoint - требуется аутентификация и владение задачей
 */
router.delete('/:id', authenticateToken, deleteTaskController);

export default router;
