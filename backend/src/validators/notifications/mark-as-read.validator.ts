/**
 * Валидатор для отметки уведомления как прочитанного
 */

import Joi from 'joi';

export const markAsReadValidator = Joi.object({
  notificationId: Joi.string().uuid().required().messages({
    'string.guid': 'ID уведомления должен быть валидным UUID',
    'any.required': 'ID уведомления обязателен',
  }),
});
