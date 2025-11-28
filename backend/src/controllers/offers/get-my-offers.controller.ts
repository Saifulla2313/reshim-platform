/**
 * Controller для получения откликов пользователя
 */

import { Response, NextFunction } from 'express';
import { GetMyOffersService } from '../../services/offers/getMyOffers.service';
import { successResponse } from '../../utils/response';
import { AuthenticatedRequest } from '../../types/auth/auth.request.dto';

export const getMyOffersController = async (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const userId = req.user!.id;
    const filters = req.query;

    const result = await GetMyOffersService.execute(userId, filters);

    successResponse(res, 'Отклики получены', result);
  } catch (error) {
    next(error);
  }
};
