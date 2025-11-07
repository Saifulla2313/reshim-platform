/**
 * Controller для создания задачи
 */

import { Response, NextFunction } from 'express';
import { AuthenticatedRequest } from '../../types/auth/auth.request.dto';
import { CreateTaskService } from '../../services/tasks/create-task.service';
import { successResponse } from '../../utils/response';

export const createTaskController = async (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const userId = req.user!.id;
    const taskData = req.body;

    const task = await CreateTaskService.createTask(userId, taskData);

    successResponse(res, 'Задача успешно создана', task, 201);
  } catch (error) {
    next(error);
  }
};
