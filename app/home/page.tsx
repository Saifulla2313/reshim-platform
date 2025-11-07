"use client";
import { useRouter } from "next/navigation";
import { HomePage } from "@/components/HomePage";
import { useApp } from "@/context/AppContext";

export default function Home() {
  const router = useRouter();
  const { setSelectedCategory } = useApp();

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

  return (
    <HomePage
      onCategoryClick={handleCategoryClick}
      onCreateTask={() => router.push("/create-task")}
      onViewOffers={() => router.push("/my-offers")}
      onViewProfile={() => router.push("/my-profile")}
    />
  );
}
