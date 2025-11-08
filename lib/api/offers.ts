/**
 * API методы для работы с откликами
 */

import { get, post, put } from "./client";
import type { ApiResponse } from "./client";
import type { Offer, CreateOfferRequest } from "./types";

/**
 * Создать отклик на задачу
 */
export async function createOffer(data: CreateOfferRequest): Promise<ApiResponse<Offer>> {
  return post<ApiResponse<Offer>>("/offers", data);
}

/**
 * Получить список откликов на задачу (для владельца задачи)
 */
export async function getTaskOffers(taskId: string): Promise<ApiResponse<Offer[]>> {
  return get<ApiResponse<Offer[]>>(`/offers/task/${taskId}`);
}

/**
 * Получить мои отклики (для исполнителя)
 */
export async function getMyOffers(): Promise<ApiResponse<Offer[]>> {
  return get<ApiResponse<Offer[]>>("/offers/my-offers");
}

/**
 * Принять отклик (для владельца задачи)
 */
export async function acceptOffer(offerId: string): Promise<ApiResponse<Offer>> {
  return put<ApiResponse<Offer>>(`/offers/${offerId}/accept`);
}

/**
 * Отклонить отклик (для владельца задачи)
 */
export async function rejectOffer(
  offerId: string,
  rejectionReason: string
): Promise<ApiResponse<Offer>> {
  return put<ApiResponse<Offer>>(`/offers/${offerId}/reject`, {
    rejection_reason: rejectionReason,
  });
}
