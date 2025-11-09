/**
 * Контроллер для отмены задачи
 */

import { Request, Response } from 'express';
import { CancelTaskService } from '../../services/tasks/cancel-task.service';
import { cancelTaskValidator } from '../../validators/tasks/cancel-task.validator';

export class CancelTaskController {
  /**
   * Отменить задачу
   */
  static async cancelTask(req: Request, res: Response): Promise<void> {
    try {
      const { error } = cancelTaskValidator.validate({
        taskId: req.params.id,
        reason: req.body.reason,
      });

      if (error) {
        res.status(400).json({
          success: false,
          message: error.details[0].message,
        });
        return;
      }

      const taskId = req.params.id;
      const userId = (req as any).user.userId;
      const reason = req.body.reason;

      const task = await CancelTaskService.cancelTask(taskId, userId, reason);

      res.status(200).json({
        success: true,
        data: task,
        message: 'Задача успешно отменена',
      });
    } catch (error: any) {
      res.status(400).json({
        success: false,
        message: error.message || 'Ошибка при отмене задачи',
        error: error.message,
      });
    }
  }
}
