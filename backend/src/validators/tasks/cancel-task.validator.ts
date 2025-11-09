/**
 * Валидатор для отмены задачи
 */

import Joi from 'joi';

export const cancelTaskValidator = Joi.object({
  taskId: Joi.string().uuid().required().messages({
    'string.guid': 'ID задачи должен быть валидным UUID',
    'any.required': 'ID задачи обязателен',
  }),
  reason: Joi.string().min(10).max(500).optional().messages({
    'string.min': 'Причина отмены должна быть минимум 10 символов',
    'string.max': 'Причина отмены должна быть максимум 500 символов',
  }),
});
