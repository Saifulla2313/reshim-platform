/**
 * Controller для получения списка задач
 */

import { Request, Response, NextFunction } from 'express';
import { ListTasksService } from '../../services/tasks/list-tasks.service';
import { sendSuccess } from '../../utils/response.util';

export class ListTasksController {
  static async handle(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const filters = {
        page: req.query.page ? parseInt(req.query.page as string) : undefined,
        limit: req.query.limit ? parseInt(req.query.limit as string) : undefined,
        category_id: req.query.category_id as string,
        status: req.query.status as 'open' | 'in_progress' | 'completed' | 'cancelled',
        min_budget: req.query.min_budget ? parseFloat(req.query.min_budget as string) : undefined,
        max_budget: req.query.max_budget ? parseFloat(req.query.max_budget as string) : undefined,
        location: req.query.location as string,
        search: req.query.search as string,
        sort_by: req.query.sort_by as 'date' | 'price' | 'offers',
        sort_order: req.query.sort_order as 'asc' | 'desc',
      };

      const result = await ListTasksService.listTasks(filters);

      sendSuccess(res, result);
    } catch (error) {
      next(error);
    }
  }
}
