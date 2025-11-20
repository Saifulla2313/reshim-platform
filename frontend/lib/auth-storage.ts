/**
 * Утилиты для работы с JWT токеном в localStorage
 */

const ACCESS_TOKEN_KEY = 'reshim_access_token';
const REFRESH_TOKEN_KEY = 'reshim_refresh_token';
const USER_KEY = 'reshim_user';

export interface StoredUser {
  id: string;
  name: string;
  email: string;
  role: 'poster' | 'tasker' | 'both' | null;
  avatar?: string | null;
  rating: number;
  reviewsCount: number;
  completedTasks: number;
  hasCompletedOnboarding: boolean;
  createdAt: string;
}

export const authStorage = {
  /**
   * Сохранить токены и данные пользователя после логина/регистрации
   */
  setAuth(accessToken: string, refreshToken: string, user: StoredUser): void {
    if (typeof window === 'undefined') return;
    
    localStorage.setItem(ACCESS_TOKEN_KEY, accessToken);
    localStorage.setItem(REFRESH_TOKEN_KEY, refreshToken);
    localStorage.setItem(USER_KEY, JSON.stringify(user));
  },

  /**
   * Получить access token
   */
  getToken(): string | null {
    if (typeof window === 'undefined') return null;
    return localStorage.getItem(ACCESS_TOKEN_KEY);
  },

  /**
   * Получить refresh token
   */
  getRefreshToken(): string | null {
    if (typeof window === 'undefined') return null;
    return localStorage.getItem(REFRESH_TOKEN_KEY);
  },

  /**
   * Обновить токены
   */
  updateTokens(accessToken: string, refreshToken: string): void {
    if (typeof window === 'undefined') return;
    
    localStorage.setItem(ACCESS_TOKEN_KEY, accessToken);
    localStorage.setItem(REFRESH_TOKEN_KEY, refreshToken);
  },

  /**
   * Получить данные пользователя
   */
  getUser(): StoredUser | null {
    if (typeof window === 'undefined') return null;
    
    const userStr = localStorage.getItem(USER_KEY);
    if (!userStr) return null;
    
    try {
      return JSON.parse(userStr);
    } catch {
      return null;
    }
  },

  /**
   * Проверить, авторизован ли пользователь
   */
  isAuthenticated(): boolean {
    return !!this.getToken();
  },

  /**
   * Очистить данные при выходе
   */
  clearAuth(): void {
    if (typeof window === 'undefined') return;
    
    localStorage.removeItem(ACCESS_TOKEN_KEY);
    localStorage.removeItem(REFRESH_TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
  },

  /**
   * Обновить данные пользователя (например, после обновления профиля)
   */
  updateUser(user: Partial<StoredUser>): void {
    const currentUser = this.getUser();
    if (!currentUser) return;
    
    const updatedUser = { ...currentUser, ...user };
    localStorage.setItem(USER_KEY, JSON.stringify(updatedUser));
  },
};
