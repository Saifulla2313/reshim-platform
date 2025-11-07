/**
 * Валидация для восстановления пароля
 */

import { body } from 'express-validator';

export const forgotPasswordValidator = [
  body('email')
    .trim()
    .notEmpty()
    .withMessage('Email обязателен')
    .isEmail()
    .withMessage('Введите корректный email')
    .normalizeEmail(),
];
