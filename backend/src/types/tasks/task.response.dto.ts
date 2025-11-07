/**
 * DTOs для ответов API задач
 */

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
  budgetMin: number;
  budgetMax: number;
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
