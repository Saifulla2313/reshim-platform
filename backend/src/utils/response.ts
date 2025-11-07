/**
 * Утилиты для стандартизации API ответов
 */

import { Response } from 'express';
import { ApiResponse, PaginatedResponse } from '../types';

/**
 * Успешный ответ
 */
export const sendSuccess = <T>(
  res: Response,
  data: T,
  message: string = 'Success',
  statusCode: number = 200
): Response => {
  const response: ApiResponse<T> = {
    success: true,
    message,
    data,
  };
  return res.status(statusCode).json(response);
};

/**
 * Ответ с ошибкой
 */
export const sendError = (
  res: Response,
  error: string,
  message: string = 'Error',
  statusCode: number = 400
): Response => {
  const response: ApiResponse = {
    success: false,
    message,
    error,
  };
  return res.status(statusCode).json(response);
};

/**
 * Ответ с пагинацией
 */
export const sendPaginated = <T>(
  res: Response,
  data: T[],
  page: number,
  limit: number,
  total: number,
  message: string = 'Success'
): Response => {
  const response: PaginatedResponse<T> = {
    success: true,
    message,
    data,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    },
  };
  return res.status(200).json(response);
};

/**
 * Ответ "Не найдено"
 */
export const sendNotFound = (
  res: Response,
  message: string = 'Resource not found'
): Response => {
  return sendError(res, 'NOT_FOUND', message, 404);
};

/**
 * Ответ "Не авторизован"
 */
export const sendUnauthorized = (
  res: Response,
  message: string = 'Unauthorized'
): Response => {
  return sendError(res, 'UNAUTHORIZED', message, 401);
};

/**
 * Ответ "Доступ запрещен"
 */
export const sendForbidden = (
  res: Response,
  message: string = 'Forbidden'
): Response => {
  return sendError(res, 'FORBIDDEN', message, 403);
};

/**
 * Ответ "Конфликт"
 */
export const sendConflict = (
  res: Response,
  message: string = 'Resource already exists'
): Response => {
  return sendError(res, 'CONFLICT', message, 409);
};

/**
 * Ответ "Внутренняя ошибка сервера"
 */
export const sendInternalError = (
  res: Response,
  message: string = 'Internal server error'
): Response => {
  return sendError(res, 'INTERNAL_ERROR', message, 500);
};

/**
 * Ответ "Валидация не пройдена"
 */
export const sendValidationError = (
  res: Response,
  errors: string[],
  message: string = 'Validation failed'
): Response => {
  const response: ApiResponse = {
    success: false,
    message,
    error: errors.join(', '),
  };
  return res.status(422).json(response);
};

/**
 * Алиасы для совместимости
 */
export const successResponse = <T>(
  res: Response,
  message: string,
  data?: T,
  statusCode: number = 200
): Response => {
  return sendSuccess(res, data, message, statusCode);
};

export const errorResponse = (
  res: Response,
  message: string,
  statusCode: number = 400,
  errors?: Record<string, string>
): Response => {
  if (errors) {
    const response = {
      success: false,
      message,
      errors,
    };
    return res.status(statusCode).json(response);
  }
  return sendError(res, message, message, statusCode);
};

