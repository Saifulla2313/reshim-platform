/**
 * Controller для удаления задачи
 */

import { Response, NextFunction } from 'express';
import { AuthenticatedRequest } from '../../types/auth/auth.request.dto';
import { DeleteTaskService } from '../../services/tasks/delete-task.service';
import { successResponse } from '../../utils/response';

export const deleteTaskController = async (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { id } = req.params;
    const userId = req.user!.id;

    await DeleteTaskService.deleteTask(id, userId);

    successResponse(res, 'Задача успешно удалена', null);
  } catch (error) {
    next(error);
  }
};
