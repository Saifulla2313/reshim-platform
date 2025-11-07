/**
 * Валидатор для обновления задачи
 */

import Joi from 'joi';

export const updateTaskSchema = Joi.object({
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
