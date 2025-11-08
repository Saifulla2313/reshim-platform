"use client";
import { Register } from "@/components/Register";
import { useRouter } from "next/navigation";
import { useApp } from "@/context/AppContext";
import { useState } from "react";

export default function RegisterPage() {
  const router = useRouter();
  const { setIsAuthenticated } = useApp();
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  const handleRegister = async (name: string, email: string, password: string) => {
    setIsLoading(true);
    setError("");

    try {
      const response = await fetch("http://localhost:8000/api/v1/auth/register", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ name, email, password }),
      });

      const data = await response.json();

      if (!response.ok) {
        const errorMsg = data.error || "Ошибка регистрации";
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
    <Register
      onRegister={handleRegister}
      onGoToLogin={() => router.push("/login")}
    />
  );
}
