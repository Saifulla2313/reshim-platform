/**
 * Controller для завершения онбординга
 */

import { Request, Response, NextFunction } from 'express';
import { CompleteOnboardingService } from '../../services/auth/complete-onboarding.service';
import { successResponse } from '../../utils/response';

export const completeOnboardingController = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const userId = req.userId;
    
    if (!userId) {
      res.status(401).json({
        success: false,
        message: 'Пользователь не авторизован'
      });
      return;
    }
    
    await CompleteOnboardingService.completeOnboarding(userId);
    
    successResponse(res, 'Онбординг завершен', { success: true });
  } catch (error) {
    next(error);
  }
};
