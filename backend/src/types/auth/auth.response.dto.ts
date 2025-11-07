/**
 * DTOs для ответов аутентификации
 */

export interface UserResponseDto {
  id: string;
  name: string;
  email: string;
  role: 'poster' | 'tasker' | 'both' | null;
  avatar?: string;
  rating: number;
  reviewsCount: number;
  completedTasks: number;
  createdAt: Date;
}

export interface AuthResponseDto {
  user: UserResponseDto;
  token: string;
  refreshToken?: string;
  expiresIn: number;
}

export interface TokenResponseDto {
  token: string;
  refreshToken?: string;
  expiresIn: number;
}
