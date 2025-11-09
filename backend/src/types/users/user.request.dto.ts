/**
 * DTOs для запросов users
 */

export interface UpdateProfileRequestDto {
  name?: string;
  bio?: string;
  phone?: string;
  location?: string;
  role?: 'poster' | 'tasker' | 'both';
}
