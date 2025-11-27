/**
 * Базовый API клиент для всех запросов к backend
 */

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000/api/v1";

export interface ApiResponse<T> {
  success: boolean;
  data: T;
  message?: string;
}

export interface ApiError {
  success: false;
  error: string;
  details?: any;
}

/**
 * Получить токен из localStorage
 */
const getToken = (): string | null => {
  if (typeof window === "undefined") return null;
  const token = localStorage.getItem("accessToken");
  console.log("API Client - Getting token:", token ? `${token.substring(0, 20)}...` : "NO TOKEN");
  return token;
};

/**
 * Базовый метод для выполнения API запросов
 */
export async function apiRequest<T>(
  endpoint: string,
  options: RequestInit = {}
): Promise<T> {
  const token = getToken();
  
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    ...(options.headers as Record<string, string>),
  };

  // Добавляем токен если он есть
  if (token) {
    headers["Authorization"] = `Bearer ${token}`;
  }

  const url = `${API_BASE_URL}${endpoint}`;

  try {
    const response = await fetch(url, {
      ...options,
      headers,
    });

    const data = await response.json();

    if (!response.ok) {
      throw {
        success: false,
        error: data.error || `HTTP error ${response.status}`,
        details: data,
        status: response.status,
      };
    }

    return data;
  } catch (error: any) {
    // Если это уже наша ошибка, пробрасываем дальше
    if (error.success === false) {
      throw error;
    }

    // Для остальных ошибок (сеть и т.д.)
    throw {
      success: false,
      error: error.message || "Ошибка соединения с сервером",
      details: error,
    };
  }
}

/**
 * GET запрос
 */
export async function get<T>(endpoint: string): Promise<T> {
  return apiRequest<T>(endpoint, { method: "GET" });
}

/**
 * POST запрос
 */
export async function post<T>(endpoint: string, body?: any): Promise<T> {
  return apiRequest<T>(endpoint, {
    method: "POST",
    body: body ? JSON.stringify(body) : undefined,
  });
}

/**
 * PUT запрос
 */
export async function put<T>(endpoint: string, body?: any): Promise<T> {
  return apiRequest<T>(endpoint, {
    method: "PUT",
    body: body ? JSON.stringify(body) : undefined,
  });
}

/**
 * DELETE запрос
 */
export async function del<T>(endpoint: string): Promise<T> {
  return apiRequest<T>(endpoint, { method: "DELETE" });
}
