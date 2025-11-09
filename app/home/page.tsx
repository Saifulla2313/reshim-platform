"use client";
import { useRouter } from "next/navigation";
import { HomePage } from "@/components/HomePage";
import { useApp } from "@/context/AppContext";
import { useEffect, useState } from "react";
import { tasksApi, Task, categoriesApi, Category } from "@/lib/api";

export default function Home() {
  const router = useRouter();
  const { setSelectedCategory } = useApp();
  const [recentTasks, setRecentTasks] = useState<Task[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const loadData = async () => {
      try {
        setIsLoading(true);
        const [tasksResponse, categoriesResponse] = await Promise.all([
          tasksApi.getTasks({
            status: "open",
            limit: 10,
            page: 1,
          }),
          categoriesApi.getCategories(),
        ]);
        
        setRecentTasks(tasksResponse.data.tasks);
        setCategories(categoriesResponse.data.categories);
      } catch (error: any) {
        console.error("Ошибка загрузки данных:", error);
      } finally {
        setIsLoading(false);
      }
    };

    loadData();
  }, []);

  const handleCategoryClick = (categoryId: string, categoryName: string) => {
    setSelectedCategory({ id: categoryId, name: categoryName });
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
      categories={categories}
      isLoadingTasks={isLoading}
    />
  );
}
