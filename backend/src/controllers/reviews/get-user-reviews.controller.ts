/**
 * Controller для получения отзывов пользователя
 */

import { Request, Response, NextFunction } from 'express';
import { GetUserReviewsService } from '../../services/reviews/get-user-reviews.service';
import { successResponse } from '../../utils/response';

export const getUserReviewsController = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { userId } = req.params;
    const page = req.query.page ? parseInt(req.query.page as string) : undefined;
    const limit = req.query.limit ? parseInt(req.query.limit as string) : undefined;

    const data = await GetUserReviewsService.getUserReviews(userId, { page, limit });

    successResponse(res, 'Отзывы успешно получены', data);
  } catch (error) {
    next(error);
  }
};
