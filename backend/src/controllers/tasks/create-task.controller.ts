/**
 * Controller для создания задачи
 */

import { Request, Response, NextFunction } from 'express';
import { CreateTaskService } from '../../services/tasks/create-task.service';
import { sendSuccess, sendError } from '../../utils/response.util';

export class CreateTaskController {
  static async handle(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const userId = req.user!.id;
      const taskData = req.body;

      const task = await CreateTaskService.createTask(userId, taskData);

      sendSuccess(res, task, 'Задача успешно создана', 201);
    } catch (error) {
      next(error);
    }
  }
}
