/**
 * Валидация для сброса пароля
 */

import { body } from 'express-validator';

export const resetPasswordValidator = [
  body('token')
    .trim()
    .notEmpty()
    .withMessage('Токен обязателен'),

  body('newPassword')
    .notEmpty()
    .withMessage('Новый пароль обязателен')
    .isLength({ min: 6 })
    .withMessage('Пароль должен содержать минимум 6 символов'),

  body('confirmPassword')
    .notEmpty()
    .withMessage('Подтверждение пароля обязательно')
    .custom((value, { req }) => {
      if (value !== req.body.newPassword) {
        throw new Error('Пароли не совпадают');
      }
      return true;
    }),
];
