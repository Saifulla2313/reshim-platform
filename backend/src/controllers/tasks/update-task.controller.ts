/**
 * Controller для обновления задачи
 */

import { Request, Response, NextFunction } from 'express';
import { UpdateTaskService } from '../../services/tasks/update-task.service';
import { sendSuccess } from '../../utils/response.util';

export class UpdateTaskController {
  static async handle(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { id } = req.params;
      const userId = req.user!.id;
      const updateData = req.body;

      const task = await UpdateTaskService.updateTask(id, userId, updateData);

      sendSuccess(res, task, 'Задача успешно обновлена');
    } catch (error) {
      next(error);
    }
  }
}
