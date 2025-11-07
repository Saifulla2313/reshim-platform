/**
 * Валидация для входа в систему
 */

import { body } from 'express-validator';

export const loginValidator = [
  body('email')
    .trim()
    .notEmpty()
    .withMessage('Email обязателен')
    .isEmail()
    .withMessage('Введите корректный email')
    .normalizeEmail(),

  body('password')
    .notEmpty()
    .withMessage('Пароль обязателен'),

  body('rememberMe')
    .optional()
    .isBoolean()
    .withMessage('rememberMe должен быть булевым значением'),
];
