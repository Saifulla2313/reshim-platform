/**
 * Controller для получения откликов на задачу
 */

import { Request, Response, NextFunction } from 'express';
import { GetTaskOffersService } from '../../services/offers/getTaskOffers.service';
import { successResponse } from '../../utils/response';

export const getTaskOffersController = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const userId = req.userId!;
    const { taskId } = req.params;

    const offers = await GetTaskOffersService.execute(taskId, userId);

    successResponse(res, 'Отклики получены', offers);
  } catch (error) {
    next(error);
  }
};
