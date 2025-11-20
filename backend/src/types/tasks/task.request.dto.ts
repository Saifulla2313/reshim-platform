/**
 * DTOs для запросов работы с задачами
 */

export type BudgetType = 'negotiable' | 'fixed' | 'hourly';

export interface CreateTaskRequestDto {
  title: string;
  description: string;
  category_id: string;
  budget_type: BudgetType;
  budget_min?: number;
  budget_max?: number;
  hourly_rate?: number;
  deadline?: string;
  location?: string;
}

export interface UpdateTaskRequestDto {
  title?: string;
  description?: string;
  category_id?: string;
  budget_type?: BudgetType;
  budget_min?: number;
  budget_max?: number;
  hourly_rate?: number;
  deadline?: string;
  location?: string;
  status?: 'open' | 'in_progress' | 'completed' | 'cancelled';
}

export interface TaskFilterQueryDto {
  page?: number;
  limit?: number;
  category_id?: string;
  status?: 'open' | 'in_progress' | 'completed' | 'cancelled';
  min_budget?: number;
  max_budget?: number;
  location?: string;
  search?: string;
  sort_by?: 'date' | 'price' | 'offers';
  sort_order?: 'asc' | 'desc';
}
