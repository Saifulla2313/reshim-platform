/**
 * Controller для создания отзыва
 */

import { Request, Response, NextFunction } from 'express';
import { CreateReviewService } from '../../services/reviews/create-review.service';
import { successResponse } from '../../utils/response';

export const createReviewController = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const userId = req.userId!;
    const reviewData = req.body;

    const review = await CreateReviewService.createReview(userId, reviewData);

    successResponse(res, 'Отзыв успешно создан', review, 201);
  } catch (error) {
    next(error);
  }
};
