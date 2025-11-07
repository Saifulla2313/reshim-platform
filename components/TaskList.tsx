import { useState } from "react";
import { Button } from "./ui/button";
import { Card } from "./ui/card";
import { Badge } from "./ui/badge";
import { 
  ArrowLeft, 
  MapPin, 
  Calendar, 
  MessageCircle, 
  DollarSign,
  SlidersHorizontal,
  Clock
} from "lucide-react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "./ui/select";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "./ui/sheet";
import { Slider } from "./ui/slider";

interface Task {
  id: string;
  title: string;
  description: string;
  price: number;
  priceType: "fixed" | "hourly";
  deadline: string;
  location: string;
  offersCount: number;
  status: "open" | "in_progress" | "completed";
  postedDate: string;
  category: string;
}

// Моковые данные
const mockTasks: Task[] = [
  {
    id: "1",
    title: "Сборка мебели IKEA",
    description: "Нужно собрать шкаф-купе и две тумбочки. Все инструменты есть.",
    price: 3000,
    priceType: "fixed",
    deadline: "2025-10-25",
    location: "Москва, Чертаново",
    offersCount: 12,
    status: "open",
    postedDate: "2025-10-19",
    category: "repair"
  },
  {
    id: "2",
    title: "Доставка документов",
    description: "Забрать документы из офиса и доставить в другой район.",
    price: 500,
    priceType: "fixed",
    deadline: "2025-10-20",
    location: "Москва, Центр",
    offersCount: 8,
    status: "open",
    postedDate: "2025-10-19",
    category: "delivery"
  },
  {
    id: "3",
    title: "Репетитор по математике",
    description: "Подготовка к ЕГЭ, требуется 2 занятия в неделю.",
    price: 1500,
    priceType: "hourly",
    deadline: "2025-11-01",
    location: "Москва, Тверская",
    offersCount: 5,
    status: "open",
    postedDate: "2025-10-18",
    category: "education"
  },
  {
    id: "4",
    title: "Уборка квартиры",
    description: "Генеральная уборка двухкомнатной квартиры. Все средства предоставлю.",
    price: 2500,
    priceType: "fixed",
    deadline: "2025-10-22",
    location: "Москва, Крылатское",
    offersCount: 15,
    status: "in_progress",
    postedDate: "2025-10-17",
    category: "cleaning"
  },
  {
    id: "5",
    title: "Разработка логотипа",
    description: "Нужен логотип для стартапа в сфере технологий.",
    price: 8000,
    priceType: "fixed",
    deadline: "2025-10-30",
    location: "Удаленно",
    offersCount: 23,
    status: "open",
    postedDate: "2025-10-19",
    category: "media"
  },
  {
    id: "6",
    title: "Настройка компьютера",
    description: "Установка программ, настройка системы, удаление вирусов.",
    price: 1200,
    priceType: "hourly",
    deadline: "2025-10-21",
    location: "Москва, Выхино",
    offersCount: 7,
    status: "open",
    postedDate: "2025-10-18",
    category: "it"
  }
];

interface TaskListProps {
  categoryId?: string;
  categoryName?: string;
  onBack: () => void;
  onTaskClick: (taskId: string) => void;
}

export function TaskList({ categoryId, categoryName, onBack, onTaskClick }: TaskListProps) {
  const [sortBy, setSortBy] = useState<string>("date");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [priceRange, setPriceRange] = useState<number[]>([0, 10000]);
  const [currentPage, setCurrentPage] = useState(1);
  const tasksPerPage = 10;

  // Фильтрация задач
  const filteredTasks = mockTasks.filter(task => {
    if (categoryId && task.category !== categoryId) return false;
    if (statusFilter !== "all" && task.status !== statusFilter) return false;
    if (task.price < priceRange[0] || task.price > priceRange[1]) return false;
    return true;
  });

  // Сортировка
  const sortedTasks = [...filteredTasks].sort((a, b) => {
    if (sortBy === "date") {
      return new Date(b.postedDate).getTime() - new Date(a.postedDate).getTime();
    }
    if (sortBy === "price_asc") {
      return a.price - b.price;
    }
    if (sortBy === "price_desc") {
      return b.price - a.price;
    }
    if (sortBy === "offers") {
      return b.offersCount - a.offersCount;
    }
    return 0;
  });

  // Пагинация
  const totalPages = Math.ceil(sortedTasks.length / tasksPerPage);
  const startIndex = (currentPage - 1) * tasksPerPage;
  const displayedTasks = sortedTasks.slice(startIndex, startIndex + tasksPerPage);

  const getStatusBadge = (status: Task["status"]) => {
    switch (status) {
      case "open":
        return <Badge className="bg-green-100 text-green-700 hover:bg-green-100">Открыта</Badge>;
      case "in_progress":
        return <Badge className="bg-blue-100 text-blue-700 hover:bg-blue-100">В работе</Badge>;
      case "completed":
        return <Badge className="bg-gray-100 text-gray-700 hover:bg-gray-100">Выполнена</Badge>;
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const today = new Date();
    const diffTime = date.getTime() - today.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    
    if (diffDays === 0) return "Сегодня";
    if (diffDays === 1) return "Завтра";
    if (diffDays > 1 && diffDays <= 7) return `Через ${diffDays} дн.`;
    
    return date.toLocaleDateString("ru-RU", { day: "numeric", month: "short" });
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <div className="flex items-center gap-3 mb-3">
            <Button variant="ghost" size="sm" onClick={onBack}>
              <ArrowLeft className="h-5 w-5" />
            </Button>
            <div>
              <h1 className="text-xl">{categoryName || "Все задания"}</h1>
              <p className="text-sm text-gray-600">{filteredTasks.length} заданий</p>
            </div>
          </div>

          {/* Filters */}
          <div className="flex items-center gap-2">
            <Select value={sortBy} onValueChange={setSortBy}>
              <SelectTrigger className="w-[180px] h-10">
                <SelectValue placeholder="Сортировка" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="date">По дате</SelectItem>
                <SelectItem value="price_asc">Цена: низкая</SelectItem>
                <SelectItem value="price_desc">Цена: высокая</SelectItem>
                <SelectItem value="offers">По откликам</SelectItem>
              </SelectContent>
            </Select>

            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-[150px] h-10">
                <SelectValue placeholder="Статус" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Все</SelectItem>
                <SelectItem value="open">Открытые</SelectItem>
                <SelectItem value="in_progress">В работе</SelectItem>
                <SelectItem value="completed">Выполненные</SelectItem>
              </SelectContent>
            </Select>

            <Sheet>
              <SheetTrigger asChild>
                <Button variant="outline" size="sm" className="h-10">
                  <SlidersHorizontal className="h-4 w-4 mr-2" />
                  Фильтры
                </Button>
              </SheetTrigger>
              <SheetContent>
                <SheetHeader>
                  <SheetTitle>Фильтры</SheetTitle>
                  <SheetDescription>
                    Настройте параметры поиска заданий
                  </SheetDescription>
                </SheetHeader>
                <div className="py-6 space-y-6">
                  <div className="space-y-3">
                    <label className="text-sm">Диапазон цен: ₽{priceRange[0]} - ₽{priceRange[1]}</label>
                    <Slider
                      value={priceRange}
                      onValueChange={setPriceRange}
                      max={10000}
                      step={100}
                      className="w-full"
                    />
                  </div>
                </div>
              </SheetContent>
            </Sheet>
          </div>
        </div>
      </header>

      {/* Task List */}
      <main className="max-w-7xl mx-auto px-4 py-6">
        <div className="space-y-4">
          {displayedTasks.map((task) => (
            <Card
              key={task.id}
              className="p-5 cursor-pointer hover:shadow-lg transition-shadow border-l-4 border-l-blue-600"
              onClick={() => onTaskClick(task.id)}
            >
              <div className="space-y-3">
                {/* Header */}
                <div className="flex items-start justify-between gap-3">
                  <div className="flex-1">
                    <h3 className="text-lg mb-1">{task.title}</h3>
                    {getStatusBadge(task.status)}
                  </div>
                  <div className="text-right">
                    <div className="flex items-center gap-1 text-blue-600">
                      <DollarSign className="h-4 w-4" />
                      <span className="text-xl">₽{task.price.toLocaleString()}</span>
                    </div>
                    <span className="text-xs text-gray-500">
                      {task.priceType === "fixed" ? "за задание" : "в час"}
                    </span>
                  </div>
                </div>

                {/* Description */}
                <p className="text-gray-600 text-sm line-clamp-2">{task.description}</p>

                {/* Meta info */}
                <div className="flex flex-wrap items-center gap-4 text-sm text-gray-600">
                  <div className="flex items-center gap-1">
                    <MapPin className="h-4 w-4" />
                    <span>{task.location}</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <Clock className="h-4 w-4" />
                    <span>{formatDate(task.deadline)}</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <MessageCircle className="h-4 w-4" />
                    <span>{task.offersCount} откликов</span>
                  </div>
                  <div className="flex items-center gap-1 text-xs">
                    <Calendar className="h-3 w-3" />
                    <span>
                      {new Date(task.postedDate).toLocaleDateString("ru-RU", {
                        day: "numeric",
                        month: "short"
                      })}
                    </span>
                  </div>
                </div>
              </div>
            </Card>
          ))}

          {displayedTasks.length === 0 && (
            <div className="text-center py-12">
              <p className="text-gray-500">Задания не найдены</p>
            </div>
          )}
        </div>

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="flex items-center justify-center gap-2 mt-8">
            <Button
              variant="outline"
              onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
              disabled={currentPage === 1}
            >
              Назад
            </Button>
            
            <div className="flex items-center gap-1">
              {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                let pageNum;
                if (totalPages <= 5) {
                  pageNum = i + 1;
                } else if (currentPage <= 3) {
                  pageNum = i + 1;
                } else if (currentPage >= totalPages - 2) {
                  pageNum = totalPages - 4 + i;
                } else {
                  pageNum = currentPage - 2 + i;
                }
                
                return (
                  <Button
                    key={pageNum}
                    variant={currentPage === pageNum ? "default" : "outline"}
                    className={currentPage === pageNum ? "bg-blue-600 hover:bg-blue-700" : ""}
                    onClick={() => setCurrentPage(pageNum)}
                  >
                    {pageNum}
                  </Button>
                );
              })}
            </div>

            <Button
              variant="outline"
              onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
              disabled={currentPage === totalPages}
            >
              Вперед
            </Button>
          </div>
        )}
      </main>
    </div>
  );
}
