/**
 * Controller для принятия отклика
 */

import { Request, Response, NextFunction } from 'express';
import { AcceptOfferService } from '../../services/offers/acceptOffer.service';
import { successResponse } from '../../utils/response';

export const acceptOfferController = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const userId = req.userId!;
    const { offerId } = req.params;

    const offer = await AcceptOfferService.execute(offerId, userId);

    successResponse(res, 'Отклик принят', offer);
  } catch (error) {
    next(error);
  }
};
