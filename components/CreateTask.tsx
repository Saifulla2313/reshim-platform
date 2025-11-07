import { useState } from "react";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Textarea } from "./ui/textarea";
import { Card } from "./ui/card";
import { Label } from "./ui/label";
import { Calendar } from "./ui/calendar";
import { RadioGroup, RadioGroupItem } from "./ui/radio-group";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "./ui/select";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "./ui/popover";
import { ArrowLeft, Calendar as CalendarIcon, MapPin, Send } from "lucide-react";
import { format } from "date-fns";
import { ru } from "date-fns/locale";

const categories = [
  { id: "repair", name: "Ремонт и строительство" },
  { id: "delivery", name: "Доставка" },
  { id: "courier", name: "Курьерские поручения" },
  { id: "cleaning", name: "Уборка" },
  { id: "education", name: "Репетиторы и обучение" },
  { id: "it", name: "IT и цифровые услуги" },
  { id: "beauty", name: "Красота и здоровье" },
  { id: "media", name: "Фото / Видео / Дизайн" },
  { id: "auto", name: "Автоуслуги" },
  { id: "legal", name: "Юридические и финансовые" },
  { id: "other", name: "Прочее" }
];

interface CreateTaskProps {
  onBack: () => void;
  onSubmit: (taskData: any) => void;
}

export function CreateTask({ onBack, onSubmit }: CreateTaskProps) {
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState("");
  const [description, setDescription] = useState("");
  const [budgetType, setBudgetType] = useState<"fixed" | "negotiable">("fixed");
  const [budgetAmount, setBudgetAmount] = useState("");
  const [deadline, setDeadline] = useState<Date>();
  const [location, setLocation] = useState("");

  const [errors, setErrors] = useState<Record<string, string>>({});

  const validateForm = () => {
    const newErrors: Record<string, string> = {};

    if (!title.trim()) {
      newErrors.title = "Введите название задачи";
    }
    if (!category) {
      newErrors.category = "Выберите категорию";
    }
    if (!description.trim()) {
      newErrors.description = "Добавьте описание";
    }
    if (budgetType === "fixed" && !budgetAmount) {
      newErrors.budget = "Укажите бюджет";
    }
    if (!deadline) {
      newErrors.deadline = "Выберите срок выполнения";
    }
    if (!location.trim()) {
      newErrors.location = "Укажите локацию";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = () => {
    if (validateForm()) {
      const taskData = {
        title,
        category,
        description,
        budgetType,
        budgetAmount: budgetType === "fixed" ? parseInt(budgetAmount) : null,
        deadline,
        location
      };
      console.log("Task data:", taskData);
      onSubmit(taskData);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 sticky top-0 z-10">
        <div className="max-w-3xl mx-auto px-4 py-4">
          <div className="flex items-center gap-3">
            <Button variant="ghost" size="sm" onClick={onBack}>
              <ArrowLeft className="h-5 w-5" />
            </Button>
            <div>
              <h1 className="text-xl">Создание задачи</h1>
              <p className="text-sm text-gray-600">Заполните все поля</p>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-3xl mx-auto px-4 py-6">
        <Card className="p-6">
          <form className="space-y-6">
            {/* Title */}
            <div className="space-y-2">
              <Label htmlFor="title">
                Название задачи <span className="text-red-500">*</span>
              </Label>
              <Input
                id="title"
                placeholder="Например: Сборка мебели IKEA"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className={errors.title ? "border-red-500" : ""}
              />
              {errors.title && (
                <p className="text-sm text-red-500">{errors.title}</p>
              )}
            </div>

            {/* Category */}
            <div className="space-y-2">
              <Label htmlFor="category">
                Категория <span className="text-red-500">*</span>
              </Label>
              <Select value={category} onValueChange={setCategory}>
                <SelectTrigger className={errors.category ? "border-red-500" : ""}>
                  <SelectValue placeholder="Выберите категорию" />
                </SelectTrigger>
                <SelectContent>
                  {categories.map((cat) => (
                    <SelectItem key={cat.id} value={cat.id}>
                      {cat.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {errors.category && (
                <p className="text-sm text-red-500">{errors.category}</p>
              )}
            </div>

            {/* Description */}
            <div className="space-y-2">
              <Label htmlFor="description">
                Описание задачи <span className="text-red-500">*</span>
              </Label>
              <Textarea
                id="description"
                placeholder="Подробно опишите, что нужно сделать, какие требования к исполнителю, есть ли особые условия..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                rows={6}
                className={errors.description ? "border-red-500" : ""}
              />
              <p className="text-sm text-gray-500">
                Минимум 50 символов. Чем подробнее описание, тем больше откликов.
              </p>
              {errors.description && (
                <p className="text-sm text-red-500">{errors.description}</p>
              )}
            </div>

            {/* Budget */}
            <div className="space-y-3">
              <Label>
                Бюджет <span className="text-red-500">*</span>
              </Label>
              <RadioGroup value={budgetType} onValueChange={(value: any) => setBudgetType(value)}>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="fixed" id="fixed" />
                  <Label htmlFor="fixed" className="cursor-pointer">
                    Фиксированная сумма
                  </Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="negotiable" id="negotiable" />
                  <Label htmlFor="negotiable" className="cursor-pointer">
                    По договорённости
                  </Label>
                </div>
              </RadioGroup>

              {budgetType === "fixed" && (
                <div className="space-y-2">
                  <div className="relative">
                    <span className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-500">
                      ₽
                    </span>
                    <Input
                      type="number"
                      placeholder="5000"
                      value={budgetAmount}
                      onChange={(e) => setBudgetAmount(e.target.value)}
                      className={`pl-8 ${errors.budget ? "border-red-500" : ""}`}
                    />
                  </div>
                  {errors.budget && (
                    <p className="text-sm text-red-500">{errors.budget}</p>
                  )}
                </div>
              )}
            </div>

            {/* Deadline */}
            <div className="space-y-2">
              <Label>
                Срок выполнения <span className="text-red-500">*</span>
              </Label>
              <Popover>
                <PopoverTrigger asChild>
                  <Button
                    variant="outline"
                    className={`w-full justify-start text-left ${
                      errors.deadline ? "border-red-500" : ""
                    }`}
                  >
                    <CalendarIcon className="mr-2 h-4 w-4" />
                    {deadline ? (
                      format(deadline, "d MMMM yyyy", { locale: ru })
                    ) : (
                      <span className="text-gray-500">Выберите дату</span>
                    )}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0" align="start">
                  <Calendar
                    mode="single"
                    selected={deadline}
                    onSelect={setDeadline}
                    disabled={(date) => date < new Date()}
                    initialFocus
                  />
                </PopoverContent>
              </Popover>
              {errors.deadline && (
                <p className="text-sm text-red-500">{errors.deadline}</p>
              )}
            </div>

            {/* Location */}
            <div className="space-y-2">
              <Label htmlFor="location">
                Локация <span className="text-red-500">*</span>
              </Label>
              <div className="relative">
                <MapPin className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                <Input
                  id="location"
                  placeholder="Москва, улица Ленина 10"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  className={`pl-10 ${errors.location ? "border-red-500" : ""}`}
                />
              </div>
              <p className="text-sm text-gray-500">
                Укажите точный адрес или район
              </p>
              {errors.location && (
                <p className="text-sm text-red-500">{errors.location}</p>
              )}
            </div>

            {/* Info Card */}
            <Card className="p-4 bg-blue-50 border-blue-200">
              <h3 className="text-sm mb-2">💡 Советы для успешной публикации:</h3>
              <ul className="text-sm text-gray-700 space-y-1">
                <li>• Используйте понятное и конкретное название</li>
                <li>• Подробно опишите задачу и требования</li>
                <li>• Укажите реальный бюджет для привлечения исполнителей</li>
                <li>• Будьте на связи для ответов на вопросы</li>
              </ul>
            </Card>

            {/* Submit Buttons */}
            <div className="flex gap-3 pt-4">
              <Button
                type="button"
                variant="outline"
                onClick={onBack}
                className="flex-1"
              >
                Отмена
              </Button>
              <Button
                type="button"
                onClick={handleSubmit}
                className="flex-1 bg-blue-600 hover:bg-blue-700"
              >
                <Send className="mr-2 h-4 w-4" />
                Опубликовать задачу
              </Button>
            </div>
          </form>
        </Card>
      </main>
    </div>
  );
}
