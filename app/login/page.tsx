"use client";
import { Login } from "@/components/Login";
import { useRouter } from "next/navigation";
import { useApp } from "@/context/AppContext";
import { useState } from "react";

export default function LoginPage() {
  const router = useRouter();
  const { setIsAuthenticated } = useApp();
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  const handleLogin = async (email: string, password: string) => {
    setIsLoading(true);
    setError("");

    try {
      const response = await fetch("http://localhost:8000/api/v1/auth/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ email, password }),
      });

      const data = await response.json();

      if (!response.ok) {
        const errorMsg = data.error || "Ошибка входа";
        setError(errorMsg);
        alert(errorMsg);
        setIsLoading(false);
        return;
      }

      // Сохраняем токен и данные пользователя
      localStorage.setItem("token", data.data.token);
      localStorage.setItem("user", JSON.stringify(data.data.user));
      
      setIsAuthenticated(true);
      router.push("/onboarding");
    } catch (err) {
      const errorMsg = "Ошибка соединения с сервером";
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
