/**
 * Controller для получения задачи по ID
 */

import { Request, Response, NextFunction } from 'express';
import { GetTaskService } from '../../services/tasks/get-task.service';
import { successResponse } from '../../utils/response';

export const getTaskController = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { id } = req.params;

    const task = await GetTaskService.getTask(id);

    successResponse(res, 'Задача получена', task);
  } catch (error) {
    next(error);
  }
};
