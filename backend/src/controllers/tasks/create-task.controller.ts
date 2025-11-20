/**
 * Controller для создания задачи
 */

import { Request, Response, NextFunction } from 'express';
import { CreateTaskService } from '../../services/tasks/create-task.service';
import { successResponse } from '../../utils/response';
import logger from '../../utils/logger';

export const createTaskController = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const userId = req.userId!;
    const taskData = req.body;

    logger.info('Creating task with data:', { userId, taskData });

    const task = await CreateTaskService.createTask(userId, taskData);

    successResponse(res, 'Задача успешно создана', task, 201);
  } catch (error) {
    next(error);
  }
};
