/**
 * Централизованный экспорт всех API методов
 */

// Экспорт модулей
export * as authApi from "./auth";
export * as tasksApi from "./tasks";
export * as offersApi from "./offers";
export * as categoriesApi from "./categories";
export * as onboardingApi from "./onboarding";
export * as chatApi from "./chat";
export * as usersApi from "./users";
export * as reviewsApi from "./reviews";
export * as notificationsApi from "./notifications";

// Экспорт типов
export * from "./types";
export type { ApiResponse, ApiError } from "./client";
