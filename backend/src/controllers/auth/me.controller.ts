/**
 * Controller для получения текущего пользователя
 */

import { Request, Response, NextFunction } from 'express';
import { MeService } from '../../services/auth/me.service';
import { successResponse, errorResponse } from '../../utils/response';

export const meController = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    // userId добавляется middleware аутентификации
    const userId = (req as any).userId;

    if (!userId) {
      errorResponse(res, 'Не авторизован', 401);
      return;
    }

    const user = await MeService.getCurrentUser(userId);

    successResponse(res, 'Данные пользователя получены', user);
  } catch (error: any) {
    if (error.message === 'Пользователь не найден') {
      errorResponse(res, error.message, 404);
    } else {
      next(error);
    }
  }
};
