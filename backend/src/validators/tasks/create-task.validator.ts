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
  
  budget_type: Joi.string()
    .valid('negotiable', 'fixed', 'hourly')
    .required()
    .messages({
      'any.only': 'Тип бюджета должен быть: negotiable, fixed или hourly',
      'any.required': 'Тип бюджета обязателен',
    }),
  
  budget_min: Joi.number()
    .min(0)
    .when('budget_type', {
      is: 'fixed',
      then: Joi.required(),
      otherwise: Joi.optional(),
    })
    .messages({
      'number.min': 'Минимальный бюджет не может быть отрицательным',
      'any.required': 'Минимальный бюджет обязателен для фиксированного бюджета',
    }),
  
  budget_max: Joi.number()
    .min(Joi.ref('budget_min'))
    .when('budget_type', {
      is: 'fixed',
      then: Joi.required(),
      otherwise: Joi.optional(),
    })
    .messages({
      'number.min': 'Максимальный бюджет не может быть меньше минимального',
      'any.required': 'Максимальный бюджет обязателен для фиксированного бюджета',
    }),
  
  hourly_rate: Joi.number()
    .min(0)
    .when('budget_type', {
      is: 'hourly',
      then: Joi.required(),
      otherwise: Joi.optional(),
    })
    .messages({
      'number.min': 'Почасовая ставка не может быть отрицательной',
      'any.required': 'Почасовая ставка обязательна для почасовой оплаты',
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
