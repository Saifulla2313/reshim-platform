/**
 * API методы для работы с откликами
 */

import { get, post, put } from "./client";
import type { ApiResponse } from "./client";
import type { Offer, CreateOfferRequest } from "./types";

export interface PosterOffer {
  id: string;
  task_id: string;
  task_title: string;
  task_category: string;
  task_location: string;
  task_deadline?: string;
  tasker_id: string;
  tasker_name: string;
  tasker_avatar?: string;
  tasker_rating: number;
  tasker_reviews_count: number;
  tasker_completed_tasks: number;
  proposed_price: number;
  message: string;
  estimated_time?: string;
  status: string;
  created_at: string;
}

export interface OffersListResponse {
  offers: Offer[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

export interface PosterOffersListResponse {
  offers: PosterOffer[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

/**
 * Создать отклик на задачу
 */
export async function createOffer(data: CreateOfferRequest): Promise<Offer> {
  const response = await post<ApiResponse<Offer>>("/offers", data);
  return response.data;
}

/**
 * Получить список откликов на задачу (для владельца задачи)
 */
export async function getTaskOffers(taskId: string): Promise<Offer[]> {
  const response = await get<ApiResponse<Offer[]>>(`/offers/task/${taskId}`);
  return response.data;
}

/**
 * Получить мои отклики (для исполнителя)
 */
export async function getMyOffers(): Promise<OffersListResponse> {
  const response = await get<ApiResponse<OffersListResponse>>("/offers/my");
  return response.data;
}

/**
 * Получить отклики на мои задачи (для заказчика)
 */
export async function getOffersForMyTasks(filters?: {
  status?: string;
  page?: number;
  limit?: number;
}): Promise<PosterOffersListResponse> {
  const params = new URLSearchParams();
  if (filters?.status) params.set("status", filters.status);
  if (filters?.page) params.set("page", filters.page.toString());
  if (filters?.limit) params.set("limit", filters.limit.toString());
  
  const queryString = params.toString();
  const url = `/offers/for-my-tasks${queryString ? `?${queryString}` : ""}`;
  
  const response = await get<ApiResponse<PosterOffersListResponse>>(url);
  return response.data;
}

/**
 * Принять отклик (для владельца задачи)
 */
export async function acceptOffer(offerId: string): Promise<Offer> {
  const response = await put<ApiResponse<Offer>>(`/offers/${offerId}/accept`);
  return response.data;
}

/**
 * Отклонить отклик (для владельца задачи)
 */
export async function rejectOffer(
  offerId: string,
  rejectionReason: string
): Promise<Offer> {
  const response = await put<ApiResponse<Offer>>(`/offers/${offerId}/reject`, {
    rejection_reason: rejectionReason,
  });
  return response.data;
}
