"use client";
import { useRouter } from "next/navigation";
import { HomePage } from "@/components/HomePage";
import { useApp } from "@/context/AppContext";
import { useEffect, useState } from "react";
import { tasksApi, Task } from "@/lib/api";

export default function Home() {
  const router = useRouter();
  const { setSelectedCategory } = useApp();
  const [recentTasks, setRecentTasks] = useState<Task[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const loadRecentTasks = async () => {
      try {
        setIsLoading(true);
        const response = await tasksApi.getTasks({
          status: "open",
          limit: 10,
          page: 1,
        });
        
        setRecentTasks(response.data.tasks);
      } catch (error: any) {
        console.error("Ошибка загрузки задач:", error);
      } finally {
        setIsLoading(false);
      }
    };

    loadRecentTasks();
  }, []);

  const handleCategoryClick = (categoryId: string) => {
    const names: Record<string, string> = {
      repair: "Ремонт и строительство",
      delivery: "Доставка",
      courier: "Курьерские поручения",
      cleaning: "Уборка",
      education: "Репетиторы и обучение",
      it: "IT и цифровые услуги",
      beauty: "Красота и здоровье",
      media: "Фото / Видео / Дизайн",
      auto: "Автоуслуги",
      legal: "Юридические и финансовые",
      other: "Прочее",
    };
    setSelectedCategory({ id: categoryId, name: names[categoryId] });
    router.push("/task-list");
  };

  const handleTaskClick = (taskId: string) => {
    router.push(`/task-detail/${taskId}`);
  };

  return (
    <HomePage
      onCategoryClick={handleCategoryClick}
      onCreateTask={() => router.push("/create-task")}
      onViewOffers={() => router.push("/my-offers")}
      onViewProfile={() => router.push("/my-profile")}
      onTaskClick={handleTaskClick}
      recentTasks={recentTasks}
      isLoadingTasks={isLoading}
    />
  );
}
