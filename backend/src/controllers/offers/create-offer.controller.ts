/**
 * Controller для создания отклика
 */

import { Request, Response, NextFunction } from 'express';
import { CreateOfferService } from '../../services/offers/createOffer.service';
import { successResponse } from '../../utils/response';

export const createOfferController = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const userId = req.userId!;
    const { taskId } = req.params;
    const offerData = req.body;

    const offer = await CreateOfferService.execute(taskId, userId, offerData);

    successResponse(res, 'Отклик успешно создан', offer, 201);
  } catch (error) {
    next(error);
  }
};
