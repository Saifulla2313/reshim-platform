/**
 * DTOs для ответов users
 */

export interface UserProfileResponseDto {
  id: string;
  name: string;
  email: string;
  phone?: string;
  role?: 'poster' | 'tasker' | 'both';
  avatarUrl?: string;
  bio?: string;
  location?: string;
  rating: number;
  completedTasks: number;
  isVerified: boolean;
  createdAt: Date;
  updatedAt: Date;
}
