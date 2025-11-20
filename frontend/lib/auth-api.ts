/**
 * API функции для аутентификации
 */

import { api } from './api-client';
import { authStorage, type StoredUser } from './auth-storage';

interface RegisterData {
  name: string;
  email: string;
  password: string;
}

interface LoginData {
  email: string;
  password: string;
}

interface AuthResponse {
  user: StoredUser;
  accessToken: string;
  refreshToken: string;
  expiresIn: number;
}

/**
 * Регистрация нового пользователя
 */
export async function register(data: RegisterData): Promise<StoredUser> {
  const response = await api.post<AuthResponse>(
    '/auth/register',
    data,
    { requireAuth: false }
  );

  authStorage.setAuth(response.accessToken, response.refreshToken, response.user);
  
  return response.user;
}

/**
 * Вход в систему
 */
export async function login(data: LoginData): Promise<StoredUser> {
  const response = await api.post<AuthResponse>(
    '/auth/login',
    data,
    { requireAuth: false }
  );

  authStorage.setAuth(response.accessToken, response.refreshToken, response.user);
  
  return response.user;
}

/**
 * Выход из системы
 */
export async function logout(): Promise<void> {
  try {
    const refreshToken = authStorage.getRefreshToken();
    await api.post('/auth/logout', { refreshToken });
  } finally {
    authStorage.clearAuth();
  }
}

/**
 * Получить данные текущего пользователя
 */
export async function getCurrentUser(): Promise<StoredUser> {
  return await api.get<StoredUser>('/auth/me');
}

/**
 * Проверить, авторизован ли пользователь
 */
export function isAuthenticated(): boolean {
  return authStorage.isAuthenticated();
}

/**
 * Получить сохраненного пользователя из localStorage
 */
export function getStoredUser(): StoredUser | null {
  return authStorage.getUser();
}
