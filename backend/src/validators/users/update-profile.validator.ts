/**
 * Валидатор для обновления профиля
 */

import { Request, Response, NextFunction } from 'express';
import Joi from 'joi';

const updateProfileSchema = Joi.object({
  name: Joi.string()
    .min(2)
    .max(100)
    .optional()
    .messages({
      'string.min': 'Имя должно содержать минимум 2 символа',
      'string.max': 'Имя не должно превышать 100 символов',
    }),
  
  bio: Joi.string()
    .max(500)
    .optional()
    .allow('', null)
    .messages({
      'string.max': 'Биография не должна превышать 500 символов',
    }),
  
  phone: Joi.string()
    .pattern(/^\+?[1-9]\d{1,14}$/)
    .optional()
    .allow('', null)
    .messages({
      'string.pattern.base': 'Некорректный формат телефона',
    }),
  
  location: Joi.string()
    .min(2)
    .max(200)
    .optional()
    .allow('', null)
    .messages({
      'string.min': 'Локация должна содержать минимум 2 символа',
      'string.max': 'Локация не должна превышать 200 символов',
    }),
  
  role: Joi.string()
    .valid('poster', 'tasker', 'both')
    .optional()
    .messages({
      'any.only': 'Роль должна быть poster, tasker или both',
    }),
}).min(1).messages({
  'object.min': 'Необходимо указать хотя бы одно поле для обновления',
});

export const updateProfileValidator = (
  req: Request,
  _res: Response,
  next: NextFunction
): void => {
  const { error } = updateProfileSchema.validate(req.body, { abortEarly: false });
  
  if (error) {
    (req as any).validationErrors = error.details.map(detail => ({
      field: detail.path.join('.'),
      message: detail.message,
    }));
  }
  
  next();
};
