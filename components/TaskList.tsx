import { useState, useEffect, useCallback } from "react";
import { Button } from "./ui/button";
import { Card } from "./ui/card";
import { Badge } from "./ui/badge";
import { Input } from "./ui/input";
import { 
  ArrowLeft, 
  MapPin, 
  Calendar, 
  MessageCircle, 
  DollarSign,
  SlidersHorizontal,
  Clock,
  Loader2,
  Search,
  X
} from "lucide-react";
import { tasksApi } from "@/lib/api";
import type { Task as APITask, TaskFilters } from "@/lib/api/types";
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
  SheetFooter,
} from "./ui/sheet";
import { Slider } from "./ui/slider";
import { Label } from "./ui/label";

interface TaskListProps {
  categoryId?: string;
  categoryName?: string;
  onBack: () => void;
  onTaskClick: (taskId: string) => void;
  initialSearch?: string;
}

export function TaskList({ categoryId, categoryName, onBack, onTaskClick, initialSearch = "" }: TaskListProps) {
  const [tasks, setTasks] = useState<APITask[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [totalTasks, setTotalTasks] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  
  const [searchQuery, setSearchQuery] = useState(initialSearch);
  const [searchInput, setSearchInput] = useState(initialSearch);
  const [sortBy, setSortBy] = useState<"date" | "price" | "offers">("date");
  const [sortOrder, setSortOrder] = useState<"asc" | "desc">("desc");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [priceRange, setPriceRange] = useState<number[]>([0, 100000]);
  const [locationFilter, setLocationFilter] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [filtersApplied, setFiltersApplied] = useState(false);
  
  const tasksPerPage = 10;

  const loadTasks = useCallback(async () => {
    try {
      setIsLoading(true);
      
      const filters: TaskFilters = {
        page: currentPage,
        limit: tasksPerPage,
        sort_by: sortBy,
        sort_order: sortOrder,
      };

      if (categoryId) {
        filters.category_id = categoryId;
      }

      if (searchQuery.trim()) {
        filters.search = searchQuery.trim();
      }

      if (statusFilter !== "all") {
        filters.status = statusFilter as TaskFilters["status"];
      }

      if (priceRange[0] > 0) {
        filters.min_budget = priceRange[0];
      }

      if (priceRange[1] < 100000) {
        filters.max_budget = priceRange[1];
      }

      if (locationFilter.trim()) {
        filters.location = locationFilter.trim();
      }

      const response = await tasksApi.getTasks(filters);
      
      setTasks(response.data.tasks || []);
      setTotalTasks(response.data.pagination?.total || 0);
      setTotalPages(response.data.pagination?.totalPages || 1);
    } catch (error) {
      console.error("Ошибка загрузки задач:", error);
      setTasks([]);
    } finally {
      setIsLoading(false);
    }
  }, [categoryId, searchQuery, statusFilter, sortBy, sortOrder, priceRange, locationFilter, currentPage]);

  useEffect(() => {
    loadTasks();
  }, [loadTasks]);

  useEffect(() => {
    setCurrentPage(1);
  }, [searchQuery, statusFilter, sortBy, sortOrder, priceRange, locationFilter, categoryId]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setSearchQuery(searchInput);
  };

  const clearSearch = () => {
    setSearchInput("");
    setSearchQuery("");
  };

  const handleSortChange = (value: string) => {
    if (value === "date") {
      setSortBy("date");
      setSortOrder("desc");
    } else if (value === "price_asc") {
      setSortBy("price");
      setSortOrder("asc");
    } else if (value === "price_desc") {
      setSortBy("price");
      setSortOrder("desc");
    } else if (value === "offers") {
      setSortBy("offers");
      setSortOrder("desc");
    }
  };

  const getSortValue = () => {
    if (sortBy === "date") return "date";
    if (sortBy === "price" && sortOrder === "asc") return "price_asc";
    if (sortBy === "price" && sortOrder === "desc") return "price_desc";
    if (sortBy === "offers") return "offers";
    return "date";
  };

  const applyFilters = () => {
    setFiltersApplied(true);
    loadTasks();
  };

  const resetFilters = () => {
    setPriceRange([0, 100000]);
    setLocationFilter("");
    setFiltersApplied(false);
  };

  const activeFiltersCount = [
    priceRange[0] > 0 || priceRange[1] < 100000,
    locationFilter.trim() !== "",
  ].filter(Boolean).length;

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

  const formatCreatedDate = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / (1000 * 60));
    const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
    const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

    if (diffMins < 60) return `${diffMins} мин. назад`;
    if (diffHours < 24) return `${diffHours} ч. назад`;
    if (diffDays < 7) return `${diffDays} дн. назад`;
    
    return date.toLocaleDateString("ru-RU", { day: "numeric", month: "short" });
  };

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
              <p className="text-sm text-gray-600">
                {isLoading ? "Загрузка..." : `${totalTasks} заданий`}
              </p>
            </div>
          </div>

          <form onSubmit={handleSearch} className="mb-3">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
              <Input
                type="text"
                placeholder="Поиск по названию задания..."
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                className="pl-10 pr-20 h-11"
              />
              {searchInput && (
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={clearSearch}
                  className="absolute right-16 top-1/2 transform -translate-y-1/2 h-7 w-7 p-0"
                >
                  <X className="h-4 w-4" />
                </Button>
              )}
              <Button
                type="submit"
                size="sm"
                className="absolute right-1 top-1/2 transform -translate-y-1/2 h-9"
              >
                Найти
              </Button>
            </div>
          </form>

          <div className="flex items-center gap-2 flex-wrap">
            <Select value={getSortValue()} onValueChange={handleSortChange}>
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
                <Button variant="outline" size="sm" className="h-10 relative">
                  <SlidersHorizontal className="h-4 w-4 mr-2" />
                  Фильтры
                  {activeFiltersCount > 0 && (
                    <span className="absolute -top-1 -right-1 bg-blue-600 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">
                      {activeFiltersCount}
                    </span>
                  )}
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
                    <Label>
                      Диапазон цен: ₽{priceRange[0].toLocaleString()} - ₽{priceRange[1].toLocaleString()}
                    </Label>
                    <Slider
                      value={priceRange}
                      onValueChange={setPriceRange}
                      max={100000}
                      step={1000}
                      className="w-full"
                    />
                    <div className="flex justify-between text-xs text-gray-500">
                      <span>₽0</span>
                      <span>₽100 000</span>
                    </div>
                  </div>

                  <div className="space-y-3">
                    <Label>Местоположение</Label>
                    <Input
                      placeholder="Например: Москва"
                      value={locationFilter}
                      onChange={(e) => setLocationFilter(e.target.value)}
                    />
                  </div>
                </div>
                <SheetFooter className="flex gap-2">
                  <Button variant="outline" onClick={resetFilters} className="flex-1">
                    Сбросить
                  </Button>
                  <Button onClick={applyFilters} className="flex-1">
                    Применить
                  </Button>
                </SheetFooter>
              </SheetContent>
            </Sheet>

            {searchQuery && (
              <div className="flex items-center gap-1 bg-blue-50 text-blue-700 px-3 py-1.5 rounded-full text-sm">
                <span>Поиск: {searchQuery}</span>
                <button onClick={clearSearch} className="ml-1 hover:text-blue-900">
                  <X className="h-3 w-3" />
                </button>
              </div>
            )}
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 py-6">
        {isLoading ? (
          <div className="flex items-center justify-center py-12">
            <Loader2 className="h-8 w-8 animate-spin text-blue-600" />
          </div>
        ) : tasks.length === 0 ? (
          <div className="text-center py-12">
            <div className="text-gray-400 mb-4">
              <Search className="h-12 w-12 mx-auto" />
            </div>
            <h3 className="text-lg font-medium text-gray-900 mb-2">Задания не найдены</h3>
            <p className="text-gray-600">
              {searchQuery 
                ? `По запросу "${searchQuery}" ничего не найдено` 
                : "Попробуйте изменить параметры поиска"}
            </p>
            {(searchQuery || activeFiltersCount > 0) && (
              <Button 
                variant="outline" 
                className="mt-4"
                onClick={() => {
                  clearSearch();
                  resetFilters();
                }}
              >
                Сбросить все фильтры
              </Button>
            )}
          </div>
        ) : (
          <>
            <div className="space-y-4">
              {tasks.map((task) => (
                <Card 
                  key={task.id} 
                  className="p-4 hover:shadow-md transition-shadow cursor-pointer"
                  onClick={() => onTaskClick(task.id)}
                >
                  <div className="flex items-start gap-4">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-2 mb-2">
                        <h3 className="font-medium text-gray-900 line-clamp-2">{task.title}</h3>
                        {getStatusBadge(task.status)}
                      </div>
                      
                      <p className="text-sm text-gray-600 line-clamp-2 mb-3">{task.description}</p>
                      
                      <div className="flex flex-wrap items-center gap-3 text-sm text-gray-500">
                        <div className="flex items-center gap-1 text-blue-600 font-medium">
                          <DollarSign className="h-4 w-4" />
                          <span>{formatPrice(task)}</span>
                        </div>
                        
                        {task.location && (
                          <div className="flex items-center gap-1">
                            <MapPin className="h-4 w-4" />
                            <span>{task.location}</span>
                          </div>
                        )}
                        
                        {task.deadline && (
                          <div className="flex items-center gap-1">
                            <Calendar className="h-4 w-4" />
                            <span>{formatDate(task.deadline)}</span>
                          </div>
                        )}
                        
                        <div className="flex items-center gap-1">
                          <MessageCircle className="h-4 w-4" />
                          <span>{task.offers_count || 0} откликов</span>
                        </div>

                        <div className="flex items-center gap-1 ml-auto text-gray-400">
                          <Clock className="h-4 w-4" />
                          <span>{formatCreatedDate(task.created_at)}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </Card>
              ))}
            </div>

            {totalPages > 1 && (
              <div className="flex justify-center items-center gap-2 mt-6">
                <Button
                  variant="outline"
                  size="sm"
                  disabled={currentPage === 1}
                  onClick={() => setCurrentPage(p => p - 1)}
                >
                  Назад
                </Button>
                <span className="text-sm text-gray-600">
                  Страница {currentPage} из {totalPages}
                </span>
                <Button
                  variant="outline"
                  size="sm"
                  disabled={currentPage === totalPages}
                  onClick={() => setCurrentPage(p => p + 1)}
                >
                  Далее
                </Button>
              </div>
            )}
          </>
        )}
      </main>
    </div>
  );
}
