/**
 * Типы данных для API запросов и ответов
 */

// ============= AUTH =============
export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  name: string;
  email: string;
  password: string;
  confirmPassword: string;
}

export interface User {
  id: string;
  email: string;
  full_name: string;
  role: "poster" | "tasker" | "both";
  rating: number;
  completed_tasks: number;
  avatar_url?: string;
  hasCompletedOnboarding: boolean;
  created_at: string;
}

export interface AuthResponse {
  accessToken: string;
  refreshToken: string;
  expiresIn: number;
  user: User;
}

// ============= TASKS =============
export interface Task {
  id: string;
  poster_id: string;
  category_id: string;
  category_name?: string;
  title: string;
  description: string;
  budget_min: number;
  budget_max: number;
  deadline?: string;
  location?: string;
  status: "open" | "in_progress" | "completed" | "cancelled";
  poster_name?: string;
  poster_avatar?: string;
  poster_rating?: number;
  offers_count?: number;
  created_at: string;
  updated_at: string;
}

export interface CreateTaskRequest {
  category_id: string;
  title: string;
  description: string;
  budget_min: number;
  budget_max: number;
  location?: string;
}

export interface UpdateTaskRequest {
  title?: string;
  description?: string;
  budget?: number;
  location?: string;
  status?: "open" | "in_progress" | "completed" | "cancelled";
}

export interface TaskFilters {
  category_id?: string;
  min_budget?: number;
  max_budget?: number;
  status?: "open" | "in_progress" | "completed" | "cancelled";
  poster_id?: string;
  search?: string;
  location?: string;
  sort_by?: "date" | "price" | "offers";
  sort_order?: "asc" | "desc";
  page?: number;
  limit?: number;
}

export interface TasksListResponse {
  tasks: Task[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

// ============= OFFERS =============
export interface Offer {
  id: string;
  task_id: string;
  tasker_id: string;
  message: string;
  proposed_price: number;
  status: "pending" | "accepted" | "rejected";
  created_at: string;
  updated_at: string;
  accepted_at?: string;
  rejected_at?: string;
  rejection_reason?: string;
  tasker_name?: string;
  tasker_rating?: number;
  task_title?: string;
}

export interface CreateOfferRequest {
  task_id: string;
  message: string;
  proposed_price: number;
}

export interface AcceptOfferRequest {
  offer_id: string;
}

export interface RejectOfferRequest {
  offer_id: string;
  rejection_reason: string;
}

// ============= CATEGORIES =============
export interface Category {
  id: string;
  name: string;
  icon?: string;
}
