import { useState, useEffect } from "react";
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
  Clock,
  Loader2
} from "lucide-react";
import { tasksApi } from "@/lib/api";
import type { Task as APITask } from "@/lib/api/types";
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

interface TaskListProps {
  categoryId?: string;
  categoryName?: string;
  onBack: () => void;
  onTaskClick: (taskId: string) => void;
}

export function TaskList({ categoryId, categoryName, onBack, onTaskClick }: TaskListProps) {
  const [tasks, setTasks] = useState<APITask[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [sortBy, setSortBy] = useState<string>("date");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [priceRange, setPriceRange] = useState<number[]>([0, 100000]);
  const [currentPage, setCurrentPage] = useState(1);
  const tasksPerPage = 10;

  useEffect(() => {
    const loadTasks = async () => {
      try {
        setIsLoading(true);
        const response = await tasksApi.getTasks({
          category_id: categoryId,
          status: statusFilter !== "all" ? statusFilter as any : undefined,
          page: 1,
          limit: 100,
        });
        
        setTasks(response.data.tasks || []);
      } catch (error) {
        console.error("Ошибка загрузки задач:", error);
      } finally {
        setIsLoading(false);
      }
    };

    loadTasks();
  }, [categoryId, statusFilter]);

  const filteredTasks = tasks.filter(task => {
    if (categoryId && task.category_id !== categoryId) return false;
    const price = task.budget_min || 0;
    if (price < priceRange[0] || price > priceRange[1]) return false;
    return true;
  });

  const sortedTasks = [...filteredTasks].sort((a, b) => {
    if (sortBy === "date") {
      return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
    }
    if (sortBy === "price_asc") {
      return (a.budget_min || 0) - (b.budget_min || 0);
    }
    if (sortBy === "price_desc") {
      return (b.budget_min || 0) - (a.budget_min || 0);
    }
    if (sortBy === "offers") {
      return (b.offers_count || 0) - (a.offers_count || 0);
    }
    return 0;
  });

  const totalPages = Math.ceil(sortedTasks.length / tasksPerPage);
  const startIndex = (currentPage - 1) * tasksPerPage;
  const displayedTasks = sortedTasks.slice(startIndex, startIndex + tasksPerPage);

  const getStatusBadge = (status: APITask["status"]) => {
    switch (status) {
      case "open":
        return <Badge className="bg-green-100 text-green-700 hover:bg-green-100">Открыта</Badge>;
      case "in_progress":
        return <Badge className="bg-blue-100 text-blue-700 hover:bg-blue-100">В работе</Badge>;
      case "completed":
        return <Badge className="bg-gray-100 text-gray-700 hover:bg-gray-100">Выполнена</Badge>;
      case "cancelled":
        return <Badge className="bg-red-100 text-red-700 hover:bg-red-100">Отменена</Badge>;
    }
  };

  const formatPrice = (task: APITask) => {
    if (task.budget_min && task.budget_max && task.budget_min !== task.budget_max) {
      return `₽${task.budget_min.toLocaleString()} - ₽${task.budget_max.toLocaleString()}`;
    }
    return `₽${(task.budget_min || task.budget_max || 0).toLocaleString()}`;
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

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-blue-600" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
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
                    <label className="text-sm">Диапазон цен: ₽{priceRange[0].toLocaleString()} - ₽{priceRange[1].toLocaleString()}</label>
                    <Slider
                      value={priceRange}
                      onValueChange={setPriceRange}
                      max={100000}
                      step={1000}
                      className="w-full"
                    />
                  </div>
                </div>
              </SheetContent>
            </Sheet>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 py-6">
        <div className="space-y-4">
          {displayedTasks.map((task) => (
            <Card
              key={task.id}
              className="p-5 cursor-pointer hover:shadow-lg transition-shadow border-l-4 border-l-blue-600"
              onClick={() => onTaskClick(task.id)}
            >
              <div className="space-y-3">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex-1">
                    <h3 className="text-lg mb-1">{task.title}</h3>
                    <div className="flex items-center gap-2">
                      {task.category_name && (
                        <Badge variant="outline" className="text-xs">{task.category_name}</Badge>
                      )}
                      {getStatusBadge(task.status)}
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="flex items-center gap-1 text-blue-600">
                      <DollarSign className="h-4 w-4" />
                      <span className="text-xl">{formatPrice(task)}</span>
                    </div>
                  </div>
                </div>

                <p className="text-gray-600 text-sm line-clamp-2">{task.description}</p>

                <div className="flex flex-wrap items-center gap-4 text-sm text-gray-600">
                  {task.location && (
                    <div className="flex items-center gap-1">
                      <MapPin className="h-4 w-4" />
                      <span>{task.location}</span>
                    </div>
                  )}
                  {task.deadline && (
                    <div className="flex items-center gap-1">
                      <Clock className="h-4 w-4" />
                      <span>{formatDate(task.deadline)}</span>
                    </div>
                  )}
                  <div className="flex items-center gap-1">
                    <MessageCircle className="h-4 w-4" />
                    <span>{task.offers_count || 0} откликов</span>
                  </div>
                  <div className="flex items-center gap-1 text-xs">
                    <Calendar className="h-3 w-3" />
                    <span>
                      {new Date(task.created_at).toLocaleDateString("ru-RU", {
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
