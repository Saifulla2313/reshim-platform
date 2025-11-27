/**
 * Controller для получения откликов на задачи пользователя (для заказчика)
 */

import { Request, Response, NextFunction } from 'express';
import { GetOffersForMyTasksService } from '../../services/offers/getOffersForMyTasks.service';
import { successResponse } from '../../utils/response';

export const getOffersForMyTasksController = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const userId = req.userId!;
    const filters = req.query;

    const result = await GetOffersForMyTasksService.execute(userId, filters as any);

    successResponse(res, 'Отклики получены', result);
  } catch (error) {
    next(error);
  }
};
