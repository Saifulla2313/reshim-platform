/**
 * Основные TypeScript типы и интерфейсы для приложения
 */

import { Request } from 'express';

// ============================================
// ТИПЫ ДЛЯ ПОЛЬЗОВАТЕЛЕЙ
// ============================================

export interface User {
  id: string;
  name: string;
  email: string;
  password_hash: string;
  phone?: string;
  bio?: string;
  location?: string;
  avatar_url?: string;
  role: UserRole;
  rating: number;
  reviews_count: number;
  completed_tasks: number;
  email_verified: boolean;
  has_completed_onboarding: boolean;
  created_at: Date;
  updated_at: Date;
}

export type UserRole = 'poster' | 'tasker' | 'both' | null;

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  phone?: string;
  bio?: string;
  location?: string;
  avatar_url?: string;
  role: UserRole;
  rating: number;
  completed_tasks: number;
  email_verified: boolean;
  created_at: Date;
}

// ============================================
// ТИПЫ ДЛЯ ЗАДАЧ
// ============================================

export interface Task {
  id: string;
  title: string;
  description: string;
  category_id: string;
  poster_id: string;
  budget_min: number;
  budget_max: number;
  deadline?: Date;
  location?: string;
  status: TaskStatus;
  offers_count: number;
  created_at: Date;
  updated_at: Date;
}

export type TaskStatus = 'open' | 'in_progress' | 'completed' | 'cancelled';

export interface TaskWithDetails extends Task {
  category_name: string;
  poster_name: string;
  poster_avatar?: string;
  poster_rating: number;
}

// ============================================
// ТИПЫ ДЛЯ ОТКЛИКОВ
// ============================================

export interface Offer {
  id: string;
  task_id: string;
  tasker_id: string;
  price: number;
  message: string;
  status: OfferStatus;
  created_at: Date;
  updated_at: Date;
}

export type OfferStatus = 'pending' | 'accepted' | 'rejected' | 'cancelled';

export interface OfferWithDetails extends Offer {
  task_title: string;
  tasker_name: string;
  tasker_avatar?: string;
  tasker_rating: number;
}

// ============================================
// ТИПЫ ДЛЯ ОТЗЫВОВ
// ============================================

export interface Review {
  id: string;
  task_id: string;
  reviewer_id: string;
  reviewee_id: string;
  rating: number;
  comment?: string;
  created_at: Date;
}

export interface ReviewWithDetails extends Review {
  reviewer_name: string;
  reviewer_avatar?: string;
  task_title: string;
}

// ============================================
// ТИПЫ ДЛЯ КАТЕГОРИЙ
// ============================================

export interface Category {
  id: string;
  name: string;
  icon?: string;
  tasks_count: number;
  created_at: Date;
}

// ============================================
// ТИПЫ ДЛЯ УВЕДОМЛЕНИЙ
// ============================================

export interface Notification {
  id: string;
  user_id: string;
  type: NotificationType;
  title: string;
  message: string;
  related_id?: string;
  is_read: boolean;
  created_at: Date;
}

export type NotificationType = 
  | 'new_offer'
  | 'offer_accepted'
  | 'offer_rejected'
  | 'task_completed'
  | 'new_review'
  | 'task_reminder';

// ============================================
// ТИПЫ ДЛЯ АУТЕНТИФИКАЦИИ
// ============================================

export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
}

export interface TokenPayload {
  userId: string;
  email: string;
  role: UserRole;
}

export interface RefreshToken {
  id: string;
  user_id: string;
  token: string;
  expires_at: Date;
  created_at: Date;
}

export interface PasswordResetToken {
  id: string;
  user_id: string;
  token: string;
  expires_at: Date;
  created_at: Date;
}

// ============================================
// ТИПЫ ДЛЯ REQUEST
// ============================================

export interface AuthRequest extends Request {
  user?: TokenPayload;
}

// ============================================
// ТИПЫ ДЛЯ API RESPONSES
// ============================================

export interface ApiResponse<T = any> {
  success: boolean;
  message: string;
  data?: T;
  error?: string;
}

export interface PaginatedResponse<T> {
  success: boolean;
  message: string;
  data: T[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

// ============================================
// ТИПЫ ДЛЯ ЗАПРОСОВ
// ============================================

export interface PaginationQuery {
  page?: number;
  limit?: number;
}

export interface TaskFilterQuery extends PaginationQuery {
  category_id?: string;
  status?: TaskStatus;
  min_budget?: number;
  max_budget?: number;
  location?: string;
  sort_by?: 'date' | 'price' | 'offers';
  sort_order?: 'asc' | 'desc';
  search?: string;
}

export interface OfferFilterQuery extends PaginationQuery {
  task_id?: string;
  tasker_id?: string;
  status?: OfferStatus;
}

export interface ReviewFilterQuery extends PaginationQuery {
  reviewee_id?: string;
  task_id?: string;
  min_rating?: number;
}

// ============================================
// ТИПЫ ДЛЯ СТАТИСТИКИ
// ============================================

export interface UserStats {
  total_tasks_posted: number;
  total_tasks_completed: number;
  total_offers_made: number;
  total_offers_accepted: number;
  average_rating: number;
  total_reviews: number;
}

export interface PlatformStats {
  total_users: number;
  total_tasks: number;
  total_offers: number;
  total_reviews: number;
  active_tasks: number;
}

