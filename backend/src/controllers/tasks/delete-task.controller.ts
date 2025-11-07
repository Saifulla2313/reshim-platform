/**
 * Controller для удаления задачи
 */

import { Request, Response, NextFunction } from 'express';
import { DeleteTaskService } from '../../services/tasks/delete-task.service';
import { sendSuccess } from '../../utils/response.util';

export class DeleteTaskController {
  static async handle(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { id } = req.params;
      const userId = req.user!.id;

      await DeleteTaskService.deleteTask(id, userId);

      sendSuccess(res, null, 'Задача успешно удалена');
    } catch (error) {
      next(error);
    }
  }
}
