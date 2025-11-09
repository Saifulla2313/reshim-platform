/**
 * Утилиты для работы с JWT токеном в localStorage
 */

const TOKEN_KEY = 'reshim_auth_token';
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
   * Сохранить токен и данные пользователя после логина/регистрации
   */
  setAuth(token: string, user: StoredUser): void {
    if (typeof window === 'undefined') return;
    
    localStorage.setItem(TOKEN_KEY, token);
    localStorage.setItem(USER_KEY, JSON.stringify(user));
  },

  /**
   * Получить токен
   */
  getToken(): string | null {
    if (typeof window === 'undefined') return null;
    return localStorage.getItem(TOKEN_KEY);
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
    
    localStorage.removeItem(TOKEN_KEY);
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
