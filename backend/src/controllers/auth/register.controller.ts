/**
 * Controller для регистрации пользователей
 */

import { Request, Response, NextFunction } from 'express';
import { RegisterService } from '../../services/auth/register.service';
import { RegisterRequestDto } from '../../types/auth/auth.request.dto';
import { successResponse, errorResponse } from '../../utils/response';

export const registerController = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const data: RegisterRequestDto = req.body;
    const ipAddress = req.ip || req.socket.remoteAddress;
    const userAgent = req.get('user-agent');

    const result = await RegisterService.register(data, ipAddress, userAgent);

    successResponse(
      res,
      'Пользователь успешно зарегистрирован',
      result,
      201
    );
  } catch (error: any) {
    if (error.message === 'Email уже используется') {
      errorResponse(res, error.message, 409);
    } else {
      next(error);
    }
  }
};
