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

    const result = await DeleteTaskService.deleteTask(id, userId);

    if (result.cancelled) {
      successResponse(res, 'Задача переведена в статус "отменена" так как на неё есть отклики', { cancelled: true });
    } else {
      successResponse(res, 'Задача успешно удалена', { cancelled: false });
    }
  } catch (error) {
    next(error);
  }
};
