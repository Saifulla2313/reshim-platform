/**
 * Controller для обновления задачи
 */

import { Response, NextFunction } from 'express';
import { AuthenticatedRequest } from '../../types/auth/auth.request.dto';
import { UpdateTaskService } from '../../services/tasks/update-task.service';
import { successResponse } from '../../utils/response';

export const updateTaskController = async (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { id } = req.params;
    const userId = req.user!.id;
    const updateData = req.body;

    const task = await UpdateTaskService.updateTask(id, userId, updateData);

    successResponse(res, 'Задача успешно обновлена', task);
  } catch (error) {
    next(error);
  }
};
