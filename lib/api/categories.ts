/**
 * API методы для категорий
 */

import { get } from "./client";
import type { ApiResponse } from "./client";

export interface Category {
  id: string;
  name: string;
  icon?: string;
  tasks_count: number;
  created_at: string;
}

/**
 * Получить все категории
 */
export async function getCategories(): Promise<ApiResponse<{ categories: Category[] }>> {
  return get<ApiResponse<{ categories: Category[] }>>("/categories");
}
