/**
 * Controller для создания задачи
 */

import { Request, Response, NextFunction } from 'express';
import { CreateTaskService } from '../../services/tasks/create-task.service';
import { successResponse } from '../../utils/response';

export const createTaskController = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const userId = req.userId!;
    const taskData = req.body;

    const task = await CreateTaskService.createTask(userId, taskData);

    successResponse(res, 'Задача успешно создана', task, 201);
  } catch (error) {
    next(error);
  }
};
