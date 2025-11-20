/**
 * DTOs для ответов API задач
 */

export type BudgetType = 'negotiable' | 'fixed' | 'hourly';

export interface TaskResponseDto {
  id: string;
  title: string;
  description: string;
  categoryId: string;
  categoryName?: string;
  posterId: string;
  posterName?: string;
  posterAvatar?: string;
  posterRating?: number;
  budgetType: BudgetType;
  budgetMin?: number;
  budgetMax?: number;
  hourlyRate?: number;
  deadline?: Date;
  location?: string;
  status: 'open' | 'in_progress' | 'completed' | 'cancelled';
  offersCount: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface TaskListResponseDto {
  tasks: TaskResponseDto[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}
