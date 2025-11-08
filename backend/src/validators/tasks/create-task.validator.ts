/**
 * Валидатор для создания задачи
 */

import { Request, Response, NextFunction } from 'express';
import Joi from 'joi';

const createTaskSchema = Joi.object({
  title: Joi.string()
    .min(10)
    .max(200)
    .required()
    .messages({
      'string.min': 'Заголовок должен содержать минимум 10 символов',
      'string.max': 'Заголовок не должен превышать 200 символов',
      'any.required': 'Заголовок обязателен',
    }),
  
  description: Joi.string()
    .min(50)
    .max(3000)
    .required()
    .messages({
      'string.min': 'Описание должно содержать минимум 50 символов',
      'string.max': 'Описание не должно превышать 3000 символов',
      'any.required': 'Описание обязательно',
    }),
  
  category_id: Joi.string()
    .uuid()
    .required()
    .messages({
      'string.guid': 'Некорректный ID категории',
      'any.required': 'Категория обязательна',
    }),
  
  budget_min: Joi.number()
    .min(0)
    .required()
    .messages({
      'number.min': 'Минимальный бюджет не может быть отрицательным',
      'any.required': 'Минимальный бюджет обязателен',
    }),
  
  budget_max: Joi.number()
    .min(Joi.ref('budget_min'))
    .required()
    .messages({
      'number.min': 'Максимальный бюджет не может быть меньше минимального',
      'any.required': 'Максимальный бюджет обязателен',
    }),
  
  deadline: Joi.date()
    .iso()
    .min('now')
    .optional()
    .messages({
      'date.min': 'Дедлайн не может быть в прошлом',
    }),
  
  location: Joi.string()
    .max(200)
    .optional()
    .messages({
      'string.max': 'Локация не должна превышать 200 символов',
    }),
});

export const createTaskValidator = (
  req: Request,
  _res: Response,
  next: NextFunction
): void => {
  const { error } = createTaskSchema.validate(req.body, { abortEarly: false });
  
  if (error) {
    (req as any).validationErrors = error.details.map(detail => ({
      field: detail.path.join('.'),
      message: detail.message,
    }));
  }
  
  next();
};
