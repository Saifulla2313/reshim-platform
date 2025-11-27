/**
 * API методы для работы с задачами
 */

import { get, post, put, del } from "./client";
import type { ApiResponse } from "./client";
import type {
  Task,
  CreateTaskRequest,
  UpdateTaskRequest,
  TaskFilters,
  TasksListResponse,
} from "./types";

/**
 * Получить список задач с фильтрацией
 */
export async function getTasks(filters?: TaskFilters): Promise<ApiResponse<TasksListResponse>> {
  const params = new URLSearchParams();
  
  if (filters) {
    Object.entries(filters).forEach(([key, value]) => {
      if (value !== undefined && value !== null) {
        params.append(key, String(value));
      }
    });
  }

  const queryString = params.toString();
  const endpoint = queryString ? `/tasks?${queryString}` : "/tasks";
  
  return get<ApiResponse<TasksListResponse>>(endpoint);
}

/**
 * Получить задачу по ID
 */
export async function getTaskById(id: string): Promise<ApiResponse<Task>> {
  return get<ApiResponse<Task>>(`/tasks/${id}`);
}

/**
 * Создать новую задачу
 */
export async function createTask(data: CreateTaskRequest): Promise<ApiResponse<Task>> {
  return post<ApiResponse<Task>>("/tasks", data);
}

/**
 * Обновить задачу
 */
export async function updateTask(
  id: string,
  data: UpdateTaskRequest
): Promise<ApiResponse<Task>> {
  return put<ApiResponse<Task>>(`/tasks/${id}`, data);
}

/**
 * Удалить задачу
 */
export async function deleteTask(id: string): Promise<ApiResponse<null>> {
  return del<ApiResponse<null>>(`/tasks/${id}`);
}

/**
 * Завершить задачу
 */
export async function completeTask(id: string): Promise<ApiResponse<Task>> {
  return put<ApiResponse<Task>>(`/tasks/${id}/complete`);
}

/**
 * Отменить задачу
 */
export async function cancelTask(id: string): Promise<ApiResponse<Task>> {
  return put<ApiResponse<Task>>(`/tasks/${id}/cancel`);
}

/**
 * Получить мои задачи (как заказчик)
 */
export async function getMyTasks(
  page: number = 1,
  limit: number = 10,
  status?: string
): Promise<ApiResponse<TasksListResponse>> {
  const params = new URLSearchParams({
    page: String(page),
    limit: String(limit),
    my_tasks: "true",
  });
  
  if (status) {
    params.append("status", status);
  }
  
  return get<ApiResponse<TasksListResponse>>(`/tasks?${params.toString()}`);
}
