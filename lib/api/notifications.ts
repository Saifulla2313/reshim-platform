/**
 * API методы для работы с уведомлениями
 */

import { get, ApiResponse } from "./client";

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000/api/v1";

export interface Notification {
  id: string;
  user_id: string;
  type: "new_offer" | "offer_accepted" | "offer_rejected" | "task_completed" | "new_review" | "new_message";
  title: string;
  message: string;
  data?: Record<string, any>;
  is_read: boolean;
  created_at: string;
}

export interface NotificationsResponse {
  notifications: Notification[];
  unreadCount: number;
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

/**
 * Получить уведомления текущего пользователя
 */
export async function getNotifications(
  page: number = 1,
  limit: number = 20
): Promise<ApiResponse<NotificationsResponse>> {
  return get<ApiResponse<NotificationsResponse>>(
    `/notifications?page=${page}&limit=${limit}`
  );
}

/**
 * Отметить уведомление как прочитанное
 */
export async function markAsRead(notificationId: string): Promise<ApiResponse<null>> {
  const token = typeof window !== "undefined" ? localStorage.getItem("accessToken") : null;

  const response = await fetch(`${API_BASE_URL}/notifications/${notificationId}/read`, {
    method: "PATCH",
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
  });

  const data = await response.json();

  if (!response.ok) {
    throw {
      success: false,
      error: data.error || `HTTP error ${response.status}`,
      details: data,
    };
  }

  return data;
}

/**
 * Отметить все уведомления как прочитанные
 */
export async function markAllAsRead(): Promise<ApiResponse<null>> {
  const token = typeof window !== "undefined" ? localStorage.getItem("accessToken") : null;

  const response = await fetch(`${API_BASE_URL}/notifications/read-all`, {
    method: "PATCH",
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
  });

  const data = await response.json();

  if (!response.ok) {
    throw {
      success: false,
      error: data.error || `HTTP error ${response.status}`,
      details: data,
    };
  }

  return data;
}
