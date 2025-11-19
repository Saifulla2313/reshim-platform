/**
 * Controller для обновления токенов
 */

import { Request, Response, NextFunction } from 'express';
import { RefreshTokenService } from '../../services/auth/refresh-token.service';
import { RefreshTokenRequestDto } from '../../types/auth/auth.response.dto';
import { successResponse, errorResponse } from '../../utils/response';

export const refreshTokenController = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { refreshToken }: RefreshTokenRequestDto = req.body;

    if (!refreshToken) {
      errorResponse(res, 'Refresh token обязателен', 400);
      return;
    }

    const ipAddress = req.ip || req.socket.remoteAddress;
    const userAgent = req.get('user-agent');

    const result = await RefreshTokenService.refreshTokens(
      refreshToken,
      ipAddress,
      userAgent
    );

    successResponse(res, 'Токены успешно обновлены', result);
  } catch (error: any) {
    if (
      error.message === 'Недействительный или истекший refresh token' ||
      error.message === 'Refresh token не найден или уже использован' ||
      error.message === 'Токен не принадлежит пользователю' ||
      error.message === 'Пользователь не найден' ||
      error.message === 'Аккаунт деактивирован'
    ) {
      errorResponse(res, error.message, 401);
    } else {
      next(error);
    }
  }
};
