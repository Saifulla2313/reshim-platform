/**
 * Controller для отклонения отклика
 */

import { Request, Response, NextFunction } from 'express';
import { RejectOfferService } from '../../services/offers/rejectOffer.service';
import { successResponse } from '../../utils/response';

export const rejectOfferController = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const userId = req.userId!;
    const { offerId } = req.params;
    const data = req.body;

    const offer = await RejectOfferService.execute(offerId, userId, data);

    successResponse(res, 'Отклик отклонен', offer);
  } catch (error) {
    next(error);
  }
};
