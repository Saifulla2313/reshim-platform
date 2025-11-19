/**
 * Controller для выхода из системы
 */

import { Request, Response, NextFunction } from 'express';
import { LogoutService } from '../../services/auth/logout.service';
import { hashToken } from '../../utils/crypto';
import { successResponse } from '../../utils/response';

export const logoutController = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    // userId добавляется middleware аутентификации
    const userId = (req as any).userId;
    const { refreshToken } = req.body;

    if (refreshToken) {
      // Удаляем конкретный refresh token (logout с одного устройства)
      const tokenHash = hashToken(refreshToken);
      await LogoutService.logoutDevice(tokenHash);
    } else {
      // Удаляем все refresh tokens пользователя (logout со всех устройств)
      await LogoutService.logout(userId);
    }

    successResponse(res, 'Выход выполнен успешно');
  } catch (error) {
    next(error);
  }
};
