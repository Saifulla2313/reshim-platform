/**
 * Middleware для валидации UUID параметров
 */

import { Request, Response, NextFunction } from 'express';
import { errorResponse } from '../../utils/response';

const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export const validateUUID = (paramName: string = 'id') => {
  return (req: Request, res: Response, next: NextFunction): void => {
    const paramValue = req.params[paramName];
    
    if (!paramValue) {
      errorResponse(res, `Параметр ${paramName} обязателен`, 400);
      return;
    }
    
    if (!UUID_REGEX.test(paramValue)) {
      errorResponse(res, `Некорректный формат UUID для параметра ${paramName}`, 400);
      return;
    }
    
    next();
  };
};
