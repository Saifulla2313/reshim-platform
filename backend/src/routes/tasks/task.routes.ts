/**
 * Маршруты для управления задачами
 */

import { Router } from 'express';
import { createTaskController } from '../../controllers/tasks/create-task.controller';
import { getTaskController } from '../../controllers/tasks/get-task.controller';
import { listTasksController } from '../../controllers/tasks/list-tasks.controller';
import { updateTaskController } from '../../controllers/tasks/update-task.controller';
import { deleteTaskController } from '../../controllers/tasks/delete-task.controller';
import { CompleteTaskController } from '../../controllers/tasks/complete-task.controller';
import { CancelTaskController } from '../../controllers/tasks/cancel-task.controller';
import { handleValidation } from '../../middlewares/validation/handle-validation.middleware';
import { authenticate } from '../../middlewares/auth/authenticate.middleware';
import { validateUUID } from '../../middlewares/validation/validate-uuid.middleware';
import { createTaskValidator } from '../../validators/tasks/create-task.validator';
import { updateTaskValidator } from '../../validators/tasks/update-task.validator';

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
router.get('/:id', validateUUID('id'), getTaskController);

/**
 * POST /api/v1/tasks
 * Создать новую задачу
 * Protected endpoint - требуется аутентификация
 */
router.post(
  '/',
  authenticate,
  createTaskValidator,
  handleValidation,
  createTaskController
);

/**
 * PUT /api/v1/tasks/:id
 * Обновить задачу
 * Protected endpoint - требуется аутентификация и владение задачей
 */
router.put(
  '/:id',
  validateUUID('id'),
  authenticate,
  updateTaskValidator,
  handleValidation,
  updateTaskController
);

/**
 * DELETE /api/v1/tasks/:id
 * Удалить задачу
 * Protected endpoint - требуется аутентификация и владение задачей
 */
router.delete('/:id', validateUUID('id'), authenticate, deleteTaskController);

/**
 * PUT /api/v1/tasks/:id/complete
 * Завершить задачу
 * Protected endpoint - требуется аутентификация и владение задачей
 */
router.put(
  '/:id/complete',
  validateUUID('id'),
  authenticate,
  CompleteTaskController.completeTask
);

/**
 * PUT /api/v1/tasks/:id/cancel
 * Отменить задачу
 * Protected endpoint - требуется аутентификация и владение задачей
 */
router.put(
  '/:id/cancel',
  validateUUID('id'),
  authenticate,
  CancelTaskController.cancelTask
);

export default router;
