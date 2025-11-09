/**
 * Валидатор для завершения задачи
 */

import Joi from 'joi';

export const completeTaskValidator = Joi.object({
  taskId: Joi.string().uuid().required().messages({
    'string.guid': 'ID задачи должен быть валидным UUID',
    'any.required': 'ID задачи обязателен',
  }),
});
