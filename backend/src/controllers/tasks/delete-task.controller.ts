/**
 * Controller для удаления задачи
 */

import { Request, Response, NextFunction } from 'express';
import { DeleteTaskService } from '../../services/tasks/delete-task.service';
import { successResponse } from '../../utils/response';

export const deleteTaskController = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { id } = req.params;
    const userId = req.userId!;

    await DeleteTaskService.deleteTask(id, userId);

    successResponse(res, 'Задача успешно удалена', null);
  } catch (error) {
    next(error);
  }
};
