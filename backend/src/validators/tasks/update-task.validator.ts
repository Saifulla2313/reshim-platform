/**
 * Валидатор для обновления задачи
 */

import { Request, Response, NextFunction } from 'express';
import Joi from 'joi';

const updateTaskSchema = Joi.object({
  title: Joi.string()
    .min(10)
    .max(200)
    .optional()
    .messages({
      'string.min': 'Заголовок должен содержать минимум 10 символов',
      'string.max': 'Заголовок не должен превышать 200 символов',
    }),
  
  description: Joi.string()
    .min(50)
    .max(3000)
    .optional()
    .messages({
      'string.min': 'Описание должно содержать минимум 50 символов',
      'string.max': 'Описание не должно превышать 3000 символов',
    }),
  
  category_id: Joi.string()
    .uuid()
    .optional()
    .messages({
      'string.guid': 'Некорректный ID категории',
    }),
  
  budget_type: Joi.string()
    .valid('negotiable', 'fixed', 'hourly')
    .optional()
    .messages({
      'any.only': 'Тип бюджета должен быть: negotiable, fixed или hourly',
    }),
  
  budget_min: Joi.number()
    .min(0)
    .optional()
    .messages({
      'number.min': 'Минимальный бюджет не может быть отрицательным',
    }),
  
  budget_max: Joi.number()
    .min(0)
    .optional()
    .messages({
      'number.min': 'Максимальный бюджет не может быть отрицательным',
    }),
  
  hourly_rate: Joi.number()
    .min(0)
    .optional()
    .messages({
      'number.min': 'Почасовая ставка не может быть отрицательной',
    }),
  
  deadline: Joi.date()
    .iso()
    .optional()
    .allow(null)
    .messages({
      'date.base': 'Некорректный формат даты',
    }),
  
  location: Joi.string()
    .max(200)
    .optional()
    .allow(null, '')
    .messages({
      'string.max': 'Локация не должна превышать 200 символов',
    }),
  
  status: Joi.string()
    .valid('open', 'in_progress', 'completed', 'cancelled')
    .optional()
    .messages({
      'any.only': 'Некорректный статус задачи',
    }),
}).min(1).messages({
  'object.min': 'Необходимо указать хотя бы одно поле для обновления',
});

export const updateTaskValidator = (
  req: Request,
  _res: Response,
  next: NextFunction
): void => {
  const { error } = updateTaskSchema.validate(req.body, { abortEarly: false });
  
  if (error) {
    (req as any).validationErrors = error.details.map(detail => ({
      field: detail.path.join('.'),
      message: detail.message,
    }));
  }
  
  next();
};
