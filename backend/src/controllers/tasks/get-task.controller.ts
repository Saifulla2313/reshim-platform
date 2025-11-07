/**
 * Controller для получения задачи по ID
 */

import { Request, Response, NextFunction } from 'express';
import { GetTaskService } from '../../services/tasks/get-task.service';
import { sendSuccess, sendError } from '../../utils/response.util';

export class GetTaskController {
  static async handle(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { id } = req.params;

      const task = await GetTaskService.getTask(id);

      sendSuccess(res, task);
    } catch (error) {
      next(error);
    }
  }
}
