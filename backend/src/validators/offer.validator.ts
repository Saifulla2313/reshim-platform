/**
 * Валидаторы для откликов
 */

import { Request, Response, NextFunction } from 'express';
import Joi from 'joi';

const createOfferSchema = Joi.object({
  price: Joi.number()
    .positive()
    .required()
    .messages({
      'number.base': 'Цена должна быть числом',
      'number.positive': 'Цена должна быть положительной',
      'any.required': 'Цена обязательна',
    }),
  description: Joi.string()
    .min(20)
    .max(1000)
    .required()
    .messages({
      'string.base': 'Описание должно быть строкой',
      'string.min': 'Описание должно содержать минимум 20 символов',
      'string.max': 'Описание не должно превышать 1000 символов',
      'any.required': 'Описание обязательно',
    }),
  estimated_time: Joi.string()
    .max(100)
    .optional()
    .allow(null, '')
    .messages({
      'string.base': 'Оценка времени должна быть строкой',
      'string.max': 'Оценка времени не должна превышать 100 символов',
    }),
});

const rejectOfferSchema = Joi.object({
  rejection_reason: Joi.string()
    .max(500)
    .optional()
    .allow(null, '')
    .messages({
      'string.base': 'Причина отклонения должна быть строкой',
      'string.max': 'Причина отклонения не должна превышать 500 символов',
    }),
});

export const createOfferValidator = (
  req: Request,
  _res: Response,
  next: NextFunction
): void => {
  const { error } = createOfferSchema.validate(req.body, { abortEarly: false });
  
  if (error) {
    (req as any).validationErrors = error.details.map(detail => ({
      field: detail.path.join('.'),
      message: detail.message,
    }));
  }
  
  next();
};

export const rejectOfferValidator = (
  req: Request,
  _res: Response,
  next: NextFunction
): void => {
  const { error } = rejectOfferSchema.validate(req.body, { abortEarly: false });
  
  if (error) {
    (req as any).validationErrors = error.details.map(detail => ({
      field: detail.path.join('.'),
      message: detail.message,
    }));
  }
  
  next();
};
