# Integration Guide - Платформа "Решим"

## 🔗 Руководство по интеграции Frontend и Backend

Этот документ содержит подробные инструкции по интеграции фронтенда (Next.js) с backend API.

---

## 📋 Содержание

1. [Настройка окружения](#настройка-окружения)
2. [API Client](#api-client)
3. [Аутентификация](#аутентификация)
4. [Интеграция компонентов](#интеграция-компонентов)
5. [Обработка ошибок](#обработка-ошибок)
6. [Загрузка файлов](#загрузка-файлов)
7. [Real-time обновления](#real-time-обновления)
8. [Тестирование](#тестирование)

---

## ⚙️ Настройка окружения

### 1. Переменные окружения

Создайте файл `.env.local` в корне проекта:

```bash
# API Configuration
NEXT_PUBLIC_API_URL=http://localhost:5000/api/v1
NEXT_PUBLIC_API_TIMEOUT=30000

# CDN для изображений
NEXT_PUBLIC_CDN_URL=https://cdn.reshim.com

# WebSocket (опционально)
NEXT_PUBLIC_WS_URL=ws://localhost:5000

# Другие настройки
NEXT_PUBLIC_APP_NAME=Решим
NEXT_PUBLIC_APP_VERSION=1.0.0
```

**Для продакшена (`.env.production`):**
```bash
NEXT_PUBLIC_API_URL=https://api.reshim.com/api/v1
NEXT_PUBLIC_CDN_URL=https://cdn.reshim.com
NEXT_PUBLIC_WS_URL=wss://api.reshim.com
```

---

## 🌐 API Client

### Создание HTTP клиента

Создайте файл `lib/api-client.ts`:

```typescript
import axios, { AxiosInstance, AxiosError, AxiosRequestConfig } from 'axios';

// Типы для стандартных ответов
export interface ApiResponse<T = any> {
  success: boolean;
  message?: string;
  data?: T;
  errors?: Record<string, string>;
}

export interface PaginatedResponse<T> {
  success: boolean;
  data: {
    items: T[];
    pagination: {
      page: number;
      limit: number;
      total: number;
      totalPages: number;
      hasNext: boolean;
      hasPrev: boolean;
    };
  };
}

class ApiClient {
  private client: AxiosInstance;

  constructor() {
    this.client = axios.create({
      baseURL: process.env.NEXT_PUBLIC_API_URL,
      timeout: parseInt(process.env.NEXT_PUBLIC_API_TIMEOUT || '30000'),
      headers: {
        'Content-Type': 'application/json',
      },
    });

    // Interceptor для добавления токена
    this.client.interceptors.request.use(
      (config) => {
        const token = this.getToken();
        if (token) {
          config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
      },
      (error) => Promise.reject(error)
    );

    // Interceptor для обработки ошибок
    this.client.interceptors.response.use(
      (response) => response,
      async (error: AxiosError) => {
        if (error.response?.status === 401) {
          // Токен истек - перенаправить на логин
          this.clearToken();
          if (typeof window !== 'undefined') {
            window.location.href = '/login';
          }
        }
        return Promise.reject(error);
      }
    );
  }

  // Управление токеном
  private getToken(): string | null {
    if (typeof window === 'undefined') return null;
    return localStorage.getItem('auth_token');
  }

  setToken(token: string): void {
    if (typeof window !== 'undefined') {
      localStorage.setItem('auth_token', token);
    }
  }

  clearToken(): void {
    if (typeof window !== 'undefined') {
      localStorage.removeItem('auth_token');
    }
  }

  // HTTP методы
  async get<T>(url: string, config?: AxiosRequestConfig): Promise<ApiResponse<T>> {
    const response = await this.client.get<ApiResponse<T>>(url, config);
    return response.data;
  }

  async post<T>(url: string, data?: any, config?: AxiosRequestConfig): Promise<ApiResponse<T>> {
    const response = await this.client.post<ApiResponse<T>>(url, data, config);
    return response.data;
  }

  async put<T>(url: string, data?: any, config?: AxiosRequestConfig): Promise<ApiResponse<T>> {
    const response = await this.client.put<ApiResponse<T>>(url, data, config);
    return response.data;
  }

  async delete<T>(url: string, config?: AxiosRequestConfig): Promise<ApiResponse<T>> {
    const response = await this.client.delete<ApiResponse<T>>(url, config);
    return response.data;
  }

  // Для загрузки файлов
  async uploadFile<T>(url: string, file: File, onProgress?: (progress: number) => void): Promise<ApiResponse<T>> {
    const formData = new FormData();
    formData.append('file', file);

    const response = await this.client.post<ApiResponse<T>>(url, formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
      onUploadProgress: (progressEvent) => {
        if (onProgress && progressEvent.total) {
          const progress = Math.round((progressEvent.loaded * 100) / progressEvent.total);
          onProgress(progress);
        }
      },
    });

    return response.data;
  }
}

// Экспорт singleton instance
export const apiClient = new ApiClient();
```

---

## 🔐 Аутентификация

### Сервис аутентификации

Создайте файл `services/auth.service.ts`:

```typescript
import { apiClient, ApiResponse } from '@/lib/api-client';

export interface User {
  id: string;
  name: string;
  email: string;
  role: 'poster' | 'tasker' | 'both' | null;
  avatar?: string;
  rating: number;
  reviewsCount: number;
  completedTasks: number;
}

export interface LoginRequest {
  email: string;
  password: string;
  rememberMe?: boolean;
}

export interface RegisterRequest {
  name: string;
  email: string;
  password: string;
  confirmPassword: string;
}

export interface AuthResponse {
  user: User;
  token: string;
  expiresIn?: number;
}

class AuthService {
  async register(data: RegisterRequest): Promise<ApiResponse<AuthResponse>> {
    const response = await apiClient.post<AuthResponse>('/auth/register', data);
    
    if (response.success && response.data?.token) {
      apiClient.setToken(response.data.token);
    }
    
    return response;
  }

  async login(data: LoginRequest): Promise<ApiResponse<AuthResponse>> {
    const response = await apiClient.post<AuthResponse>('/auth/login', data);
    
    if (response.success && response.data?.token) {
      apiClient.setToken(response.data.token);
    }
    
    return response;
  }

  async logout(): Promise<void> {
    try {
      await apiClient.post('/auth/logout');
    } finally {
      apiClient.clearToken();
    }
  }

  async getCurrentUser(): Promise<ApiResponse<User>> {
    return apiClient.get<User>('/auth/me');
  }

  async forgotPassword(email: string): Promise<ApiResponse> {
    return apiClient.post('/auth/forgot-password', { email });
  }

  async resetPassword(token: string, newPassword: string): Promise<ApiResponse> {
    return apiClient.post('/auth/reset-password', {
      token,
      newPassword,
      confirmPassword: newPassword,
    });
  }

  isAuthenticated(): boolean {
    return !!apiClient['getToken']();
  }
}

export const authService = new AuthService();
```

---

### Обновление компонента Login

Обновите `components/Login.tsx`:

```typescript
import { useState } from "react";
import { useRouter } from "next/navigation";
import { authService } from "@/services/auth.service";
import { useApp } from "@/context/AppContext";
// ... остальные импорты

export function Login({ onLogin, onGoToRegister }: LoginProps) {
  const router = useRouter();
  const { setIsAuthenticated } = useApp();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [rememberMe, setRememberMe] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) return;

    setIsLoading(true);
    setErrors({});

    try {
      const response = await authService.login({
        email,
        password,
        rememberMe,
      });

      if (response.success && response.data) {
        setIsAuthenticated(true);
        onLogin(email, password); // Для совместимости
        
        // Перенаправление
        if (!response.data.user.role) {
          router.push('/onboarding');
        } else {
          router.push('/home');
        }
      }
    } catch (error: any) {
      const errorMessage = error.response?.data?.message || 'Ошибка входа';
      setErrors({ general: errorMessage });
    } finally {
      setIsLoading(false);
    }
  };

  // ... остальной код компонента
}
```

---

## 📦 Сервисы для работы с данными

### Task Service

Создайте файл `services/task.service.ts`:

```typescript
import { apiClient, ApiResponse, PaginatedResponse } from '@/lib/api-client';

export interface Task {
  id: string;
  title: string;
  description: string;
  category: {
    id: string;
    name: string;
  };
  price: number;
  priceType: 'fixed' | 'hourly' | 'range' | 'negotiable';
  priceMax?: number;
  location: string;
  locationCoords?: {
    lat: number;
    lng: number;
  };
  deadline: string;
  status: 'open' | 'in_progress' | 'completed' | 'cancelled';
  author: {
    id: string;
    name: string;
    avatar?: string;
    rating: number;
  };
  offersCount: number;
  createdAt: string;
  updatedAt: string;
}

export interface CreateTaskRequest {
  title: string;
  category: string;
  description: string;
  budgetType: 'fixed' | 'hourly' | 'range' | 'negotiable';
  budgetAmount?: number;
  budgetMax?: number;
  deadline: string;
  location: string;
  locationCoords?: {
    lat: number;
    lng: number;
  };
}

export interface TaskFilters {
  category?: string;
  status?: string;
  location?: string;
  minPrice?: number;
  maxPrice?: number;
  sortBy?: 'date' | 'price_asc' | 'price_desc' | 'offers';
  page?: number;
  limit?: number;
  search?: string;
}

class TaskService {
  async getTasks(filters?: TaskFilters): Promise<PaginatedResponse<Task>> {
    const params = new URLSearchParams();
    
    if (filters) {
      Object.entries(filters).forEach(([key, value]) => {
        if (value !== undefined && value !== null) {
          params.append(key, value.toString());
        }
      });
    }

    return apiClient.get<PaginatedResponse<Task>>(`/tasks?${params.toString()}`);
  }

  async getTaskById(taskId: string): Promise<ApiResponse<Task>> {
    return apiClient.get<Task>(`/tasks/${taskId}`);
  }

  async createTask(data: CreateTaskRequest): Promise<ApiResponse<Task>> {
    return apiClient.post<Task>('/tasks', data);
  }

  async updateTask(taskId: string, data: Partial<CreateTaskRequest>): Promise<ApiResponse<Task>> {
    return apiClient.put<Task>(`/tasks/${taskId}`, data);
  }

  async deleteTask(taskId: string): Promise<ApiResponse> {
    return apiClient.delete(`/tasks/${taskId}`);
  }

  async getMyTasks(filters?: { status?: string; page?: number; limit?: number }): Promise<PaginatedResponse<Task>> {
    const params = new URLSearchParams();
    
    if (filters) {
      Object.entries(filters).forEach(([key, value]) => {
        if (value !== undefined) {
          params.append(key, value.toString());
        }
      });
    }

    return apiClient.get<PaginatedResponse<Task>>(`/tasks/my?${params.toString()}`);
  }
}

export const taskService = new TaskService();
```

---

### Offer Service

Создайте файл `services/offer.service.ts`:

```typescript
import { apiClient, ApiResponse } from '@/lib/api-client';

export interface Offer {
  id: string;
  taskId: string;
  tasker: {
    id: string;
    name: string;
    avatar?: string;
    rating: number;
    reviewsCount: number;
    completedTasks: number;
  };
  price: number;
  description: string;
  estimatedTime: string;
  status: 'pending' | 'accepted' | 'rejected' | 'withdrawn';
  createdAt: string;
}

export interface CreateOfferRequest {
  price: number;
  description: string;
  estimatedTime: string;
}

class OfferService {
  async createOffer(taskId: string, data: CreateOfferRequest): Promise<ApiResponse<Offer>> {
    return apiClient.post<Offer>(`/tasks/${taskId}/offers`, data);
  }

  async getTaskOffers(taskId: string): Promise<ApiResponse<{ offers: Offer[]; total: number }>> {
    return apiClient.get(`/tasks/${taskId}/offers`);
  }

  async getMyOffers(filters?: { status?: string; page?: number; limit?: number }): Promise<ApiResponse> {
    const params = new URLSearchParams();
    
    if (filters) {
      Object.entries(filters).forEach(([key, value]) => {
        if (value !== undefined) {
          params.append(key, value.toString());
        }
      });
    }

    return apiClient.get(`/offers/my?${params.toString()}`);
  }

  async acceptOffer(offerId: string): Promise<ApiResponse> {
    return apiClient.post(`/offers/${offerId}/accept`);
  }

  async rejectOffer(offerId: string, reason?: string): Promise<ApiResponse> {
    return apiClient.post(`/offers/${offerId}/reject`, { reason });
  }
}

export const offerService = new OfferService();
```

---

## 🔄 Интеграция компонентов

### Пример: TaskList с API

Обновите `components/TaskList.tsx`:

```typescript
import { useState, useEffect } from "react";
import { taskService, Task, TaskFilters } from "@/services/task.service";
// ... остальные импорты

export function TaskList({ categoryId, categoryName, onBack, onTaskClick }: TaskListProps) {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [pagination, setPagination] = useState({
    page: 1,
    totalPages: 1,
    total: 0,
  });
  
  const [filters, setFilters] = useState<TaskFilters>({
    category: categoryId,
    status: 'open',
    sortBy: 'date',
    page: 1,
    limit: 10,
  });

  useEffect(() => {
    loadTasks();
  }, [filters]);

  const loadTasks = async () => {
    setIsLoading(true);
    setError(null);

    try {
      const response = await taskService.getTasks(filters);
      
      if (response.success && response.data) {
        setTasks(response.data.items);
        setPagination(response.data.pagination);
      }
    } catch (err: any) {
      setError(err.response?.data?.message || 'Ошибка загрузки задач');
    } finally {
      setIsLoading(false);
    }
  };

  const handleFilterChange = (key: keyof TaskFilters, value: any) => {
    setFilters(prev => ({ ...prev, [key]: value, page: 1 }));
  };

  const handlePageChange = (page: number) => {
    setFilters(prev => ({ ...prev, page }));
  };

  if (isLoading) {
    return <div>Загрузка...</div>;
  }

  if (error) {
    return <div>Ошибка: {error}</div>;
  }

  // ... остальной код компонента с отображением задач
}
```

---

### Пример: CreateTask с API

Обновите `components/CreateTask.tsx`:

```typescript
import { useState } from "react";
import { useRouter } from "next/navigation";
import { taskService, CreateTaskRequest } from "@/services/task.service";
// ... остальные импорты

export function CreateTask({ onBack, onSubmit }: CreateTaskProps) {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  
  // ... state для формы

  const handleSubmit = async () => {
    if (!validateForm()) return;

    setIsLoading(true);
    setErrors({});

    try {
      const taskData: CreateTaskRequest = {
        title,
        category,
        description,
        budgetType: budgetType,
        budgetAmount: budgetType === 'fixed' ? parseInt(budgetAmount) : undefined,
        budgetMax: budgetType === 'range' ? parseInt(budgetMax) : undefined,
        deadline: deadline?.toISOString() || '',
        location,
        locationCoords: locationCoords,
      };

      const response = await taskService.createTask(taskData);

      if (response.success && response.data) {
        onSubmit(taskData); // Для совместимости
        router.push(`/task-detail/${response.data.id}`);
      }
    } catch (error: any) {
      const apiErrors = error.response?.data?.errors || {};
      const errorMessage = error.response?.data?.message || 'Ошибка создания задачи';
      
      setErrors({
        general: errorMessage,
        ...apiErrors,
      });
    } finally {
      setIsLoading(false);
    }
  };

  // ... остальной код компонента
}
```

---

## ❌ Обработка ошибок

### Глобальный обработчик ошибок

Создайте файл `lib/error-handler.ts`:

```typescript
import { AxiosError } from 'axios';
import { toast } from 'sonner'; // или ваша библиотека для toast

export interface ApiError {
  success: false;
  message: string;
  errors?: Record<string, string>;
  code?: string;
}

export function handleApiError(error: unknown): ApiError {
  if (error instanceof AxiosError) {
    const apiError = error.response?.data as ApiError;
    
    // Показать toast с ошибкой
    if (apiError?.message) {
      toast.error(apiError.message);
    }
    
    return {
      success: false,
      message: apiError?.message || 'Произошла ошибка',
      errors: apiError?.errors,
      code: apiError?.code,
    };
  }
  
  // Неизвестная ошибка
  const message = 'Произошла неизвестная ошибка';
  toast.error(message);
  
  return {
    success: false,
    message,
  };
}

// Использование в компонентах
try {
  await taskService.createTask(data);
} catch (error) {
  const apiError = handleApiError(error);
  setErrors(apiError.errors || {});
}
```

---

## 📤 Загрузка файлов

### Сервис для загрузки аватара

Создайте файл `services/upload.service.ts`:

```typescript
import { apiClient, ApiResponse } from '@/lib/api-client';

export interface UploadResponse {
  url: string;
  filename: string;
  size: number;
}

class UploadService {
  async uploadAvatar(
    file: File,
    onProgress?: (progress: number) => void
  ): Promise<ApiResponse<UploadResponse>> {
    return apiClient.uploadFile<UploadResponse>('/users/avatar', file, onProgress);
  }

  async uploadTaskImage(
    taskId: string,
    file: File,
    onProgress?: (progress: number) => void
  ): Promise<ApiResponse<UploadResponse>> {
    return apiClient.uploadFile<UploadResponse>(`/tasks/${taskId}/images`, file, onProgress);
  }
}

export const uploadService = new UploadService();
```

### Компонент для загрузки аватара

```typescript
import { useState } from 'react';
import { uploadService } from '@/services/upload.service';

export function AvatarUpload() {
  const [isUploading, setIsUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [avatarUrl, setAvatarUrl] = useState<string | null>(null);

  const handleFileSelect = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    // Валидация
    if (!file.type.match(/image\/(jpeg|jpg|png|webp)/)) {
      alert('Поддерживаются только JPG, PNG и WebP');
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      alert('Максимальный размер файла: 5 MB');
      return;
    }

    setIsUploading(true);
    setProgress(0);

    try {
      const response = await uploadService.uploadAvatar(file, (progress) => {
        setProgress(progress);
      });

      if (response.success && response.data) {
        setAvatarUrl(response.data.url);
      }
    } catch (error) {
      console.error('Upload error:', error);
      alert('Ошибка загрузки файла');
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <div>
      <input
        type="file"
        accept="image/jpeg,image/jpg,image/png,image/webp"
        onChange={handleFileSelect}
        disabled={isUploading}
      />
      
      {isUploading && (
        <div>
          <progress value={progress} max={100} />
          <span>{progress}%</span>
        </div>
      )}
      
      {avatarUrl && (
        <img src={avatarUrl} alt="Avatar" width={100} height={100} />
      )}
    </div>
  );
}
```

---

## 🔄 Real-time обновления (опционально)

### WebSocket клиент

Создайте файл `lib/websocket-client.ts`:

```typescript
import { io, Socket } from 'socket.io-client';

class WebSocketClient {
  private socket: Socket | null = null;

  connect(token: string) {
    this.socket = io(process.env.NEXT_PUBLIC_WS_URL || '', {
      auth: { token },
      transports: ['websocket'],
    });

    this.socket.on('connect', () => {
      console.log('WebSocket connected');
    });

    this.socket.on('disconnect', () => {
      console.log('WebSocket disconnected');
    });
  }

  disconnect() {
    this.socket?.disconnect();
    this.socket = null;
  }

  // Подписка на уведомления
  onNotification(callback: (notification: any) => void) {
    this.socket?.on('notification', callback);
  }

  // Подписка на обновления задачи
  onTaskUpdate(taskId: string, callback: (task: any) => void) {
    this.socket?.emit('subscribe:task', taskId);
    this.socket?.on(`task:${taskId}:update`, callback);
  }

  // Отписка
  offTaskUpdate(taskId: string) {
    this.socket?.emit('unsubscribe:task', taskId);
    this.socket?.off(`task:${taskId}:update`);
  }
}

export const wsClient = new WebSocketClient();
```

---

## 🧪 Тестирование

### Мокирование API для тестов

Создайте файл `__mocks__/api-client.ts`:

```typescript
export const apiClient = {
  get: jest.fn(),
  post: jest.fn(),
  put: jest.fn(),
  delete: jest.fn(),
  setToken: jest.fn(),
  clearToken: jest.fn(),
  uploadFile: jest.fn(),
};
```

### Пример теста компонента

```typescript
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { Login } from '@/components/Login';
import { authService } from '@/services/auth.service';

jest.mock('@/services/auth.service');

describe('Login Component', () => {
  it('should login successfully', async () => {
    const mockLogin = jest.fn().mockResolvedValue({
      success: true,
      data: {
        user: { id: '1', name: 'Test User', email: 'test@example.com' },
        token: 'test-token',
      },
    });

    (authService.login as jest.Mock) = mockLogin;

    render(<Login onLogin={jest.fn()} onGoToRegister={jest.fn()} />);

    fireEvent.change(screen.getByLabelText(/email/i), {
      target: { value: 'test@example.com' },
    });
    fireEvent.change(screen.getByLabelText(/пароль/i), {
      target: { value: 'password123' },
    });
    fireEvent.click(screen.getByRole('button', { name: /войти/i }));

    await waitFor(() => {
      expect(mockLogin).toHaveBeenCalledWith({
        email: 'test@example.com',
        password: 'password123',
        rememberMe: false,
      });
    });
  });
});
```

---

## 📝 Checklist интеграции

### Backend
- [ ] API развернут и доступен
- [ ] CORS настроен для фронтенда
- [ ] JWT токены работают
- [ ] Все эндпоинты реализованы
- [ ] Валидация данных работает
- [ ] Обработка ошибок настроена
- [ ] Rate limiting настроен
- [ ] Логирование работает

### Frontend
- [ ] API клиент настроен
- [ ] Переменные окружения заданы
- [ ] Сервисы для всех сущностей созданы
- [ ] Компоненты интегрированы с API
- [ ] Обработка ошибок реализована
- [ ] Загрузка файлов работает
- [ ] Токены сохраняются и используются
- [ ] Редиректы настроены
- [ ] Loading states добавлены
- [ ] Тесты написаны

---

## 🚀 Запуск в разработке

### Backend
```bash
cd backend
npm install
npm run dev
# Сервер запустится на http://localhost:5000
```

### Frontend
```bash
cd frontend
npm install
npm run dev
# Приложение запустится на http://localhost:3000
```

---

## 📚 Дополнительные ресурсы

- [Next.js Documentation](https://nextjs.org/docs)
- [Axios Documentation](https://axios-http.com/docs/intro)
- [React Query](https://tanstack.com/query/latest) - для кеширования запросов
- [SWR](https://swr.vercel.app/) - альтернатива React Query

---

**Версия:** 1.0  
**Дата создания:** 7 ноября 2025  
**Статус:** В разработке

