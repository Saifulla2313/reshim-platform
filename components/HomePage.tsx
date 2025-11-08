import { useState } from "react";
import { Input } from "./ui/input";
import { Button } from "./ui/button";
import { Card } from "./ui/card";
import { 
  Search, 
  Plus, 
  Wrench, 
  Package, 
  Bike, 
  Sparkles, 
  GraduationCap, 
  Laptop, 
  Heart, 
  Camera, 
  Car, 
  Scale,
  MoreHorizontal,
  MapPin,
  Clock
} from "lucide-react";

interface Category {
  id: string;
  name: string;
  icon: typeof Wrench;
  count: number;
}

interface Task {
  id: string;
  title: string;
  description: string;
  budget: number;
  location?: string;
  created_at: string;
  poster_name?: string;
  category_name?: string;
}

const categories: Category[] = [
  { id: "repair", name: "Ремонт и строительство", icon: Wrench, count: 234 },
  { id: "delivery", name: "Доставка", icon: Package, count: 156 },
  { id: "courier", name: "Курьерские поручения", icon: Bike, count: 89 },
  { id: "cleaning", name: "Уборка", icon: Sparkles, count: 178 },
  { id: "education", name: "Репетиторы и обучение", icon: GraduationCap, count: 145 },
  { id: "it", name: "IT и цифровые услуги", icon: Laptop, count: 267 },
  { id: "beauty", name: "Красота и здоровье", icon: Heart, count: 92 },
  { id: "media", name: "Фото / Видео / Дизайн", icon: Camera, count: 103 },
  { id: "auto", name: "Автоуслуги", icon: Car, count: 67 },
  { id: "legal", name: "Юридические и финансовые", icon: Scale, count: 54 },
  { id: "other", name: "Прочее", icon: MoreHorizontal, count: 198 }
];

interface HomePageProps {
  onCategoryClick: (categoryId: string) => void;
  onCreateTask: () => void;
  onViewOffers?: () => void;
  onViewProfile?: () => void;
  onTaskClick?: (taskId: string) => void;
  recentTasks?: Task[];
  isLoadingTasks?: boolean;
}

export function HomePage({ 
  onCategoryClick, 
  onCreateTask, 
  onViewOffers, 
  onViewProfile,
  onTaskClick,
  recentTasks = [],
  isLoadingTasks = false
}: HomePageProps) {
  const [searchQuery, setSearchQuery] = useState("");

  const filteredCategories = categories.filter(category =>
    category.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 60) return `${diffMins} мин назад`;
    if (diffHours < 24) return `${diffHours} ч назад`;
    return `${diffDays} дн назад`;
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between mb-4">
            <h1 className="text-2xl text-blue-600">Решим</h1>
            <div className="flex gap-2">
              {onViewOffers && (
                <Button variant="outline" size="sm" onClick={onViewOffers}>
                  Отклики
                </Button>
              )}
              <Button variant="ghost" size="sm" onClick={onViewProfile}>
                Профиль
              </Button>
            </div>
          </div>
          
          {/* Search Bar */}
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-5 w-5" />
            <Input
              type="text"
              placeholder="Поиск задачи или категории..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10 h-12"
            />
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 py-6">
        {/* Recent Tasks Section */}
        {recentTasks.length > 0 && (
          <div className="mb-8">
            <div className="mb-4">
              <h2 className="text-xl mb-2">Последние задания</h2>
              <p className="text-gray-600">Свежие предложения от заказчиков</p>
            </div>
            
            <div className="space-y-3">
              {isLoadingTasks ? (
                <div className="text-center py-8">
                  <p className="text-gray-500">Загрузка...</p>
                </div>
              ) : (
                recentTasks.slice(0, 5).map((task) => (
                  <Card
                    key={task.id}
                    className="p-4 cursor-pointer hover:shadow-md transition-shadow"
                    onClick={() => onTaskClick && onTaskClick(task.id)}
                  >
                    <div className="flex justify-between items-start mb-2">
                      <h3 className="text-base font-semibold text-gray-900">{task.title}</h3>
                      <span className="text-lg font-bold text-blue-600">{task.budget} ₽</span>
                    </div>
                    <p className="text-sm text-gray-600 mb-3 line-clamp-2">{task.description}</p>
                    <div className="flex items-center gap-4 text-xs text-gray-500">
                      {task.location && (
                        <div className="flex items-center gap-1">
                          <MapPin className="h-3 w-3" />
                          <span>{task.location}</span>
                        </div>
                      )}
                      <div className="flex items-center gap-1">
                        <Clock className="h-3 w-3" />
                        <span>{formatDate(task.created_at)}</span>
                      </div>
                      {task.category_name && (
                        <span className="bg-blue-50 text-blue-600 px-2 py-1 rounded">
                          {task.category_name}
                        </span>
                      )}
                    </div>
                  </Card>
                ))
              )}
            </div>
          </div>
        )}

        <div className="mb-6">
          <h2 className="text-xl mb-2">Категории услуг</h2>
          <p className="text-gray-600">Выберите категорию или создайте своё задание</p>
        </div>

        {/* Categories Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-4 gap-4 pb-24">
          {filteredCategories.map((category) => {
            const Icon = category.icon;
            return (
              <Card
                key={category.id}
                className="p-6 cursor-pointer hover:shadow-lg transition-all hover:scale-105 border-2 hover:border-blue-600"
                onClick={() => onCategoryClick(category.id)}
              >
                <div className="flex flex-col items-center text-center space-y-3">
                  <div className="bg-blue-50 w-16 h-16 rounded-full flex items-center justify-center">
                    <Icon className="w-8 h-8 text-blue-600" />
                  </div>
                  <div className="space-y-1">
                    <h3 className="text-sm leading-tight">{category.name}</h3>
                    <p className="text-xs text-gray-500">{category.count} заданий</p>
                  </div>
                </div>
              </Card>
            );
          })}
        </div>

        {filteredCategories.length === 0 && (
          <div className="text-center py-12">
            <p className="text-gray-500">Категории не найдены</p>
          </div>
        )}
      </main>

      {/* Floating Action Button */}
      <div className="fixed bottom-6 right-6 z-20">
        <Button
          onClick={onCreateTask}
          size="lg"
          className="h-14 px-6 bg-blue-600 hover:bg-blue-700 shadow-lg rounded-full"
        >
          <Plus className="mr-2 h-5 w-5" />
          Создать задачу
        </Button>
      </div>
    </div>
  );
}