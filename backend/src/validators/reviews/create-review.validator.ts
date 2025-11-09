/**
 * Валидатор для создания отзыва
 */

import { Request, Response, NextFunction } from 'express';
import Joi from 'joi';

const createReviewSchema = Joi.object({
  task_id: Joi.string()
    .uuid()
    .required()
    .messages({
      'string.guid': 'Некорректный ID задачи',
      'any.required': 'ID задачи обязателен',
    }),
  
  reviewee_id: Joi.string()
    .uuid()
    .required()
    .messages({
      'string.guid': 'Некорректный ID получателя отзыва',
      'any.required': 'ID получателя отзыва обязателен',
    }),
  
  rating: Joi.number()
    .integer()
    .min(1)
    .max(5)
    .required()
    .messages({
      'number.min': 'Рейтинг должен быть от 1 до 5',
      'number.max': 'Рейтинг должен быть от 1 до 5',
      'any.required': 'Рейтинг обязателен',
    }),
  
  comment: Joi.string()
    .min(10)
    .max(1000)
    .optional()
    .allow('')
    .messages({
      'string.min': 'Комментарий должен содержать минимум 10 символов',
      'string.max': 'Комментарий не должен превышать 1000 символов',
    }),
});

export const createReviewValidator = (
  req: Request,
  _res: Response,
  next: NextFunction
): void => {
  const { error } = createReviewSchema.validate(req.body, { abortEarly: false });
  
  if (error) {
    (req as any).validationErrors = error.details.map(detail => ({
      field: detail.path.join('.'),
      message: detail.message,
    }));
  }
  
  next();
};
