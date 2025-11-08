/**
 * Controller для обновления задачи
 */

import { Request, Response, NextFunction } from 'express';
import { UpdateTaskService } from '../../services/tasks/update-task.service';
import { successResponse } from '../../utils/response';

export const updateTaskController = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { id } = req.params;
    const userId = req.userId!;
    const updateData = req.body;

    const task = await UpdateTaskService.updateTask(id, userId, updateData);

    successResponse(res, 'Задача успешно обновлена', task);
  } catch (error) {
    next(error);
  }
};
