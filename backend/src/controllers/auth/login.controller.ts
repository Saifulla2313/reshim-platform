/**
 * Controller для входа в систему
 */

import { Request, Response, NextFunction } from 'express';
import { LoginService } from '../../services/auth/login.service';
import { LoginRequestDto } from '../../types/auth/auth.request.dto';
import { successResponse, errorResponse } from '../../utils/response';

export const loginController = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const data: LoginRequestDto = req.body;
    const ipAddress = req.ip || req.socket.remoteAddress;
    const userAgent = req.get('user-agent');

    const result = await LoginService.login(data, ipAddress, userAgent);

    successResponse(res, 'Успешный вход', result);
  } catch (error: any) {
    if (
      error.message === 'Неверный email или пароль' ||
      error.message === 'Аккаунт деактивирован'
    ) {
      errorResponse(res, error.message, 401);
    } else {
      next(error);
    }
  }
};
