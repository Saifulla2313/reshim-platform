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
  posterId: string;
  categoryId: string;
  categoryName?: string;
  title: string;
  description: string;
  budgetMin: number;
  budgetMax: number;
  deadline?: string;
  location?: string;
  status: "open" | "in_progress" | "completed" | "cancelled";
  posterName?: string;
  posterAvatar?: string;
  posterRating?: number;
  offersCount?: number;
  createdAt: string;
  updatedAt: string;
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
  taskId: string;
  taskerId: string;
  message: string;
  proposedPrice: number;
  status: "pending" | "accepted" | "rejected";
  createdAt: string;
  updatedAt: string;
  acceptedAt?: string;
  rejectedAt?: string;
  rejectionReason?: string;
  taskerName?: string;
  taskerRating?: number;
  taskTitle?: string;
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
