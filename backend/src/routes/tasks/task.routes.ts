/**
 * Маршруты для управления задачами
 */

import { Router } from 'express';
import { createTaskController } from '../../controllers/tasks/create-task.controller';
import { getTaskController } from '../../controllers/tasks/get-task.controller';
import { listTasksController } from '../../controllers/tasks/list-tasks.controller';
import { myTasksController } from '../../controllers/tasks/my-tasks.controller';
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
 * @swagger
 * /tasks:
 *   get:
 *     summary: Получить список задач
 *     description: Получить список задач с фильтрацией, поиском и пагинацией
 *     tags: [Tasks]
 *     parameters:
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           default: 1
 *         description: Номер страницы
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           default: 10
 *         description: Количество задач на странице
 *       - in: query
 *         name: category_id
 *         schema:
 *           type: string
 *           format: uuid
 *         description: Фильтр по категории
 *       - in: query
 *         name: status
 *         schema:
 *           type: string
 *           enum: [open, in_progress, completed, cancelled]
 *         description: Фильтр по статусу
 *       - in: query
 *         name: search
 *         schema:
 *           type: string
 *         description: Поиск по названию и описанию
 *     responses:
 *       200:
 *         description: Список задач успешно получен
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 message:
 *                   type: string
 *                 data:
 *                   type: object
 *                   properties:
 *                     tasks:
 *                       type: array
 *                       items:
 *                         type: object
 *                     pagination:
 *                       type: object
 *                       properties:
 *                         total:
 *                           type: integer
 *                         page:
 *                           type: integer
 *                         limit:
 *                           type: integer
 *                         totalPages:
 *                           type: integer
 */
router.get('/', listTasksController);

/**
 * @swagger
 * /tasks/my-tasks:
 *   get:
 *     summary: Получить задачи текущего пользователя
 *     tags: [Tasks]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           default: 1
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           default: 20
 *     responses:
 *       200:
 *         description: Список задач пользователя
 *       401:
 *         description: Не авторизован
 */
router.get('/my-tasks', authenticate, myTasksController);

/**
 * @swagger
 * /tasks/{id}:
 *   get:
 *     summary: Получить задачу по ID
 *     tags: [Tasks]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *         description: ID задачи
 *     responses:
 *       200:
 *         description: Задача найдена
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 message:
 *                   type: string
 *                 data:
 *                   type: object
 *       404:
 *         description: Задача не найдена
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
router.get('/:id', validateUUID('id'), getTaskController);

/**
 * @swagger
 * /tasks:
 *   post:
 *     summary: Создать новую задачу
 *     tags: [Tasks]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - title
 *               - description
 *               - category_id
 *               - budget_type
 *             properties:
 *               title:
 *                 type: string
 *                 minLength: 10
 *                 maxLength: 200
 *                 example: Разработать веб-сайт
 *               description:
 *                 type: string
 *                 minLength: 50
 *                 example: Нужен сайт-визитка для строительной компании с адаптивным дизайном
 *               category_id:
 *                 type: string
 *                 format: uuid
 *                 example: 550e8400-e29b-41d4-a716-446655440000
 *               budget_type:
 *                 type: string
 *                 enum: [negotiable, fixed, hourly]
 *                 example: fixed
 *                 description: Тип бюджета - negotiable (договорной), fixed (фиксированный), hourly (почасовой)
 *               budget_min:
 *                 type: number
 *                 minimum: 0
 *                 example: 10000
 *                 description: Минимальный бюджет (обязателен для budget_type=fixed)
 *               budget_max:
 *                 type: number
 *                 minimum: 0
 *                 example: 50000
 *                 description: Максимальный бюджет (обязателен для budget_type=fixed)
 *               hourly_rate:
 *                 type: number
 *                 minimum: 0
 *                 example: 1500
 *                 description: Почасовая ставка в рублях (обязательна для budget_type=hourly)
 *               deadline:
 *                 type: string
 *                 format: date
 *                 example: 2025-12-31
 *               location:
 *                 type: string
 *                 example: Москва
 *     responses:
 *       201:
 *         description: Задача успешно создана
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 message:
 *                   type: string
 *                 data:
 *                   type: object
 *       400:
 *         description: Ошибка валидации
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       401:
 *         description: Не авторизован
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
router.post(
  '/',
  authenticate,
  createTaskValidator,
  handleValidation,
  createTaskController
);

/**
 * @swagger
 * /tasks/{id}:
 *   put:
 *     summary: Обновить задачу
 *     tags: [Tasks]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               title:
 *                 type: string
 *               description:
 *                 type: string
 *               budget_min:
 *                 type: number
 *               budget_max:
 *                 type: number
 *               deadline:
 *                 type: string
 *                 format: date
 *               location:
 *                 type: string
 *     responses:
 *       200:
 *         description: Задача успешно обновлена
 *       401:
 *         description: Не авторизован
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       404:
 *         description: Задача не найдена
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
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
 * @swagger
 * /tasks/{id}:
 *   delete:
 *     summary: Удалить задачу
 *     tags: [Tasks]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *     responses:
 *       200:
 *         description: Задача успешно удалена
 *       401:
 *         description: Не авторизован
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       404:
 *         description: Задача не найдена
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
router.delete('/:id', validateUUID('id'), authenticate, deleteTaskController);

/**
 * @swagger
 * /tasks/{id}/complete:
 *   put:
 *     summary: Завершить задачу
 *     tags: [Tasks]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *     responses:
 *       200:
 *         description: Задача завершена
 *       401:
 *         description: Не авторизован
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
router.put(
  '/:id/complete',
  validateUUID('id'),
  authenticate,
  CompleteTaskController.completeTask
);

/**
 * @swagger
 * /tasks/{id}/cancel:
 *   put:
 *     summary: Отменить задачу
 *     tags: [Tasks]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *     responses:
 *       200:
 *         description: Задача отменена
 *       401:
 *         description: Не авторизован
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
router.put(
  '/:id/cancel',
  validateUUID('id'),
  authenticate,
  CancelTaskController.cancelTask
);

export default router;
