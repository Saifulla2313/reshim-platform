/**
 * API методы для работы с пользователями
 */

import { get, put, ApiResponse } from "./client";

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000/api/v1";

export interface UserProfile {
  id: string;
  email: string;
  full_name: string;
  bio?: string;
  phone?: string;
  location?: string;
  role: "poster" | "tasker" | "both";
  rating: number;
  reviews_count: number;
  completed_tasks: number;
  avatar_url?: string;
  created_at: string;
}

export interface UpdateProfileRequest {
  full_name?: string;
  bio?: string;
  phone?: string;
  location?: string;
  role?: "poster" | "tasker" | "both";
}

export interface AvatarUploadResponse {
  avatarUrl: string;
}

/**
 * Получить профиль пользователя по ID
 */
export async function getUserProfile(userId: string): Promise<ApiResponse<UserProfile>> {
  return get<ApiResponse<UserProfile>>(`/users/${userId}`);
}

/**
 * Обновить свой профиль
 */
export async function updateProfile(data: UpdateProfileRequest): Promise<ApiResponse<UserProfile>> {
  return put<ApiResponse<UserProfile>>("/users/profile", data);
}

/**
 * Загрузить аватар
 */
export async function uploadAvatar(file: File): Promise<ApiResponse<AvatarUploadResponse>> {
  const formData = new FormData();
  formData.append("avatar", file);

  const token = typeof window !== "undefined" ? localStorage.getItem("accessToken") : null;

  const response = await fetch(`${API_BASE_URL}/users/avatar`, {
    method: "POST",
    headers: token ? { Authorization: `Bearer ${token}` } : {},
    body: formData,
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
