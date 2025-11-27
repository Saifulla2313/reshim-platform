"use client";
import { Login } from "@/components/Login";
import { useRouter } from "next/navigation";
import { useApp } from "@/context/AppContext";
import { useState } from "react";
import { authApi } from "@/lib/api";

export default function LoginPage() {
  const router = useRouter();
  const { setIsAuthenticated, setAccessToken, setUser } = useApp();
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  const handleLogin = async (email: string, password: string) => {
    setIsLoading(true);
    setError("");

    try {
      const response = await authApi.login({ email, password });

      // Сохраняем токен и данные пользователя через AppContext
      const userData = {
        id: response.data.user.id,
        name: response.data.user.full_name,
        email: response.data.user.email,
        role: response.data.user.role,
        avatar_url: response.data.user.avatar_url,
      };

      console.log("Login - Saving token:", response.data.token.substring(0, 20) + "...");
      console.log("Login - User data:", userData);
      setAccessToken(response.data.token);
      setUser(userData);
      setIsAuthenticated(true);
      console.log("Login - Token saved to localStorage");
      
      // Проверяем, прошел ли пользователь онбординг
      if (response.data.user.hasCompletedOnboarding) {
        router.push("/home");
      } else {
        router.push("/onboarding");
      }
    } catch (err: any) {
      const errorMsg = err.message || "Ошибка соединения с сервером";
      setError(errorMsg);
      alert(errorMsg);
      setIsLoading(false);
    }
  };

  return (
    <Login
      onLogin={handleLogin}
      onGoToRegister={() => router.push("/register")}
    />
  );
}
