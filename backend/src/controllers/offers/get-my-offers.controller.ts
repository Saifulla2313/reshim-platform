/**
 * Controller для получения откликов пользователя
 */

import { Request, Response, NextFunction } from 'express';
import { GetMyOffersService } from '../../services/offers/getMyOffers.service';
import { successResponse } from '../../utils/response';

export const getMyOffersController = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const userId = req.userId!;
    const filters = req.query;

    const result = await GetMyOffersService.execute(userId, filters);

    successResponse(res, 'Отклики получены', result);
  } catch (error) {
    next(error);
  }
};
