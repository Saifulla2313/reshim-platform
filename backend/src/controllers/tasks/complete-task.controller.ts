/**
 * Контроллер для завершения задачи
 */

import { Request, Response } from 'express';
import { CompleteTaskService } from '../../services/tasks/complete-task.service';
import { completeTaskValidator } from '../../validators/tasks/complete-task.validator';

export class CompleteTaskController {
  /**
   * Завершить задачу
   */
  static async completeTask(req: Request, res: Response): Promise<void> {
    try {
      const { error } = completeTaskValidator.validate({
        taskId: req.params.id,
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

      const task = await CompleteTaskService.completeTask(taskId, userId);

      res.status(200).json({
        success: true,
        data: task,
        message: 'Задача успешно завершена',
      });
    } catch (error: any) {
      res.status(400).json({
        success: false,
        message: error.message || 'Ошибка при завершении задачи',
        error: error.message,
      });
    }
  }
}
