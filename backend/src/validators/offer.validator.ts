/**
 * Валидаторы для откликов
 */

import Joi from 'joi';

export const createOfferValidator = Joi.object({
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

export const rejectOfferValidator = Joi.object({
  rejection_reason: Joi.string()
    .max(500)
    .optional()
    .allow(null, '')
    .messages({
      'string.base': 'Причина отклонения должна быть строкой',
      'string.max': 'Причина отклонения не должна превышать 500 символов',
    }),
});

export const listOffersQueryValidator = Joi.object({
  status: Joi.string()
    .valid('pending', 'accepted', 'rejected', 'withdrawn')
    .optional()
    .messages({
      'any.only': 'Недопустимый статус',
    }),
  page: Joi.number()
    .integer()
    .min(1)
    .optional()
    .default(1)
    .messages({
      'number.base': 'Страница должна быть числом',
      'number.integer': 'Страница должна быть целым числом',
      'number.min': 'Страница должна быть >= 1',
    }),
  limit: Joi.number()
    .integer()
    .min(1)
    .max(100)
    .optional()
    .default(10)
    .messages({
      'number.base': 'Лимит должен быть числом',
      'number.integer': 'Лимит должен быть целым числом',
      'number.min': 'Лимит должен быть >= 1',
      'number.max': 'Лимит должен быть <= 100',
    }),
  sortBy: Joi.string()
    .valid('created_at', 'price')
    .optional()
    .default('created_at')
    .messages({
      'any.only': 'Недопустимое поле для сортировки',
    }),
  sortOrder: Joi.string()
    .valid('asc', 'desc')
    .optional()
    .default('desc')
    .messages({
      'any.only': 'Недопустимый порядок сортировки',
    }),
});
