/**
 * API методы для аутентификации
 */

import { post, get } from "./client";
import type { ApiResponse } from "./client";
import type { LoginRequest, RegisterRequest, AuthResponse, User } from "./types";

/**
 * Вход в систему
 */
export async function login(credentials: LoginRequest): Promise<ApiResponse<AuthResponse>> {
  return post<ApiResponse<AuthResponse>>("/auth/login", credentials);
}

/**
 * Регистрация нового пользователя
 */
export async function register(data: RegisterRequest): Promise<ApiResponse<AuthResponse>> {
  return post<ApiResponse<AuthResponse>>("/auth/register", data);
}

/**
 * Получить информацию о текущем пользователе
 */
export async function getCurrentUser(): Promise<ApiResponse<User>> {
  return get<ApiResponse<User>>("/auth/me");
}

/**
 * Выход из системы
 */
export async function logout(): Promise<ApiResponse<null>> {
  return post<ApiResponse<null>>("/auth/logout");
}
