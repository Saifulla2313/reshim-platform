"use client";
import { Register } from "@/components/Register";
import { useRouter } from "next/navigation";
import { useApp } from "@/context/AppContext";
import { useState } from "react";
import { authApi } from "@/lib/api";

export default function RegisterPage() {
  const router = useRouter();
  const { setIsAuthenticated } = useApp();
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  const handleRegister = async (name: string, email: string, password: string) => {
    setIsLoading(true);
    setError("");

    try {
      const response = await authApi.register({ 
        name, 
        email, 
        password,
        confirmPassword: password
      });

      // Сохраняем токен и данные пользователя
      localStorage.setItem("token", response.data.token);
      localStorage.setItem("user", JSON.stringify(response.data.user));
      
      setIsAuthenticated(true);
      router.push("/onboarding");
    } catch (err: any) {
      const errorMsg = err.message || "Ошибка соединения с сервером";
      setError(errorMsg);
      alert(errorMsg);
      setIsLoading(false);
    }
  };

  return (
    <Register
      onRegister={handleRegister}
      onGoToLogin={() => router.push("/login")}
    />
  );
}
