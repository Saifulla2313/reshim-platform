/**
 * Controller для выхода из системы
 */

import { Request, Response, NextFunction } from 'express';
import { LogoutService } from '../../services/auth/logout.service';
import { successResponse } from '../../utils/response';

export const logoutController = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    // userId добавляется middleware аутентификации
    const userId = (req as any).userId;

    await LogoutService.logout(userId);

    successResponse(res, 'Выход выполнен успешно');
  } catch (error) {
    next(error);
  }
};
