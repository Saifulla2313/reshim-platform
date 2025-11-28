/**
 * Middleware для проверки JWT токена
 */

import { Request, Response, NextFunction } from 'express';
import { verifyToken } from '../../utils/jwt';
import { errorResponse } from '../../utils/response';
import { TokenPayload } from '../../types/auth/token-payload.type';

// Расширяем тип Request для типобезопасности
declare global {
  namespace Express {
    interface Request {
      userId?: string;
      userEmail?: string;
      userRole?: string | null;
      user?: {
        id: string;
        email: string;
        role?: string | null;
      };
    }
  }
}

export const authenticate = (
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  try {
    // Получаем токен из заголовка Authorization
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      errorResponse(res, 'Токен авторизации не предоставлен', 401);
      return;
    }

    const token = authHeader.substring(7); // Убираем 'Bearer '

    // Верификация токена
    const payload = verifyToken(token) as TokenPayload;

    // Добавляем данные пользователя в request (legacy format)
    req.userId = payload.userId;
    req.userEmail = payload.email;
    req.userRole = payload.role;
    
    // Также добавляем в формате req.user для совместимости с контроллерами
    req.user = {
      id: payload.userId,
      email: payload.email,
      role: payload.role
    };

    next();
  } catch (error: any) {
    if (error.name === 'JsonWebTokenError') {
      errorResponse(res, 'Недействительный токен', 401);
    } else if (error.name === 'TokenExpiredError') {
      errorResponse(res, 'Токен истек', 401);
    } else {
      errorResponse(res, 'Ошибка авторизации', 401);
    }
  }
};
