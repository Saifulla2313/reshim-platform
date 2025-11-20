/**
 * API клиент с автоматической отправкой JWT токена
 */

import { authStorage } from './auth-storage';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000/api/v1';

interface RequestOptions extends RequestInit {
  requireAuth?: boolean;
}

export class ApiError extends Error {
  constructor(
    public status: number,
    public message: string,
    public data?: any
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

/**
 * Обновить токены через refresh endpoint
 */
async function refreshTokens(): Promise<boolean> {
  try {
    const refreshToken = authStorage.getRefreshToken();
    if (!refreshToken) {
      return false;
    }

    const response = await fetch(`${API_BASE_URL}/auth/refresh`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ refreshToken }),
    });

    if (!response.ok) {
      return false;
    }

    const data = await response.json();
    const { accessToken, refreshToken: newRefreshToken } = data.data || data;

    if (accessToken && newRefreshToken) {
      authStorage.updateTokens(accessToken, newRefreshToken);
      return true;
    }

    return false;
  } catch {
    return false;
  }
}

/**
 * Основная функция для API запросов
 */
export async function apiRequest<T = any>(
  endpoint: string,
  options: RequestOptions = {},
  isRetry: boolean = false
): Promise<T> {
  const { requireAuth = true, headers = {}, ...restOptions } = options;

  const requestHeaders: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(headers as Record<string, string>),
  };

  if (requireAuth) {
    const token = authStorage.getToken();
    if (token) {
      requestHeaders['Authorization'] = `Bearer ${token}`;
    }
  }

  const url = `${API_BASE_URL}${endpoint}`;

  try {
    const response = await fetch(url, {
      ...restOptions,
      headers: requestHeaders,
    });

    const data = await response.json();

    if (!response.ok) {
      // Если 401 и это не повторная попытка, пытаемся обновить токены
      if (response.status === 401 && !isRetry && requireAuth) {
        const refreshed = await refreshTokens();
        if (refreshed) {
          // Повторяем запрос с новым токеном
          return apiRequest<T>(endpoint, options, true);
        }
      }

      throw new ApiError(
        response.status,
        data.message || 'Произошла ошибка',
        data
      );
    }

    return data.data || data;
  } catch (error) {
    if (error instanceof ApiError) {
      // Если после попытки обновления токена все равно 401, перенаправляем на логин
      if (error.status === 401 && isRetry) {
        authStorage.clearAuth();
        if (typeof window !== 'undefined') {
          window.location.href = '/login';
        }
      }
      throw error;
    }

    throw new Error('Ошибка соединения с сервером');
  }
}

export const api = {
  get: <T = any>(endpoint: string, options?: RequestOptions) =>
    apiRequest<T>(endpoint, { ...options, method: 'GET' }),

  post: <T = any>(endpoint: string, body?: any, options?: RequestOptions) =>
    apiRequest<T>(endpoint, {
      ...options,
      method: 'POST',
      body: JSON.stringify(body),
    }),

  put: <T = any>(endpoint: string, body?: any, options?: RequestOptions) =>
    apiRequest<T>(endpoint, {
      ...options,
      method: 'PUT',
      body: JSON.stringify(body),
    }),

  delete: <T = any>(endpoint: string, options?: RequestOptions) =>
    apiRequest<T>(endpoint, { ...options, method: 'DELETE' }),

  patch: <T = any>(endpoint: string, body?: any, options?: RequestOptions) =>
    apiRequest<T>(endpoint, {
      ...options,
      method: 'PATCH',
      body: JSON.stringify(body),
    }),
};
