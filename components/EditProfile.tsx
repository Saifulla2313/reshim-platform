"use client";

import { useState, useEffect, useRef } from "react";
import { Button } from "./ui/button";
import { Card } from "./ui/card";
import { Input } from "./ui/input";
import { Textarea } from "./ui/textarea";
import { Label } from "./ui/label";
import { Avatar, AvatarFallback, AvatarImage } from "./ui/avatar";
import { ArrowLeft, User, Upload, Save, Loader2 } from "lucide-react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "./ui/select";
import * as usersApi from "@/lib/api/users";
import { authApi } from "@/lib/api";

interface EditProfileData {
  name: string;
  bio: string;
  location: string;
  phone: string;
  email: string;
  role: "poster" | "tasker" | "both";
  avatar?: string;
}

interface EditProfileProps {
  onBack: () => void;
  onSave: (data: EditProfileData) => void;
}

export function EditProfile({ onBack, onSave }: EditProfileProps) {
  const [formData, setFormData] = useState<EditProfileData>({
    name: "",
    bio: "",
    location: "",
    phone: "",
    email: "",
    role: "both",
    avatar: undefined
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [isUploadingAvatar, setIsUploadingAvatar] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    loadUserProfile();
  }, []);

  const loadUserProfile = async () => {
    try {
      setIsLoading(true);
      const response = await authApi.getCurrentUser();
      if (response.success && response.data) {
        const user = response.data as any;
        setFormData({
          name: user.full_name || "",
          bio: user.bio || "",
          location: user.location || "",
          phone: user.phone || "",
          email: user.email || "",
          role: user.role || "both",
          avatar: user.avatar_url || undefined,
        });
      }
    } catch (error) {
      console.error("Ошибка загрузки профиля:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleChange = (field: keyof EditProfileData, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => {
        const newErrors = { ...prev };
        delete newErrors[field];
        return newErrors;
      });
    }
  };

  const validateForm = () => {
    const newErrors: Record<string, string> = {};

    if (!formData.name.trim()) {
      newErrors.name = "Введите имя";
    } else if (formData.name.trim().length < 2) {
      newErrors.name = "Имя должно содержать минимум 2 символа";
    }

    if (formData.bio.length > 500) {
      newErrors.bio = "Описание не должно превышать 500 символов";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateForm()) return;

    try {
      setIsSaving(true);
      await usersApi.updateProfile({
        full_name: formData.name,
        bio: formData.bio,
        phone: formData.phone,
        location: formData.location,
        role: formData.role,
      });
      onSave(formData);
    } catch (error: any) {
      console.error("Ошибка сохранения профиля:", error);
      setErrors({ general: error.error || "Ошибка сохранения профиля" });
    } finally {
      setIsSaving(false);
    }
  };

  const handleAvatarClick = () => {
    fileInputRef.current?.click();
  };

  const handleAvatarChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setErrors({ avatar: "Выберите изображение" });
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setErrors({ avatar: "Размер файла не должен превышать 5 МБ" });
      return;
    }

    try {
      setIsUploadingAvatar(true);
      const response = await usersApi.uploadAvatar(file);
      if (response.success && response.data) {
        const apiBaseUrl = process.env.NEXT_PUBLIC_API_URL?.replace("/api/v1", "") || "http://localhost:8000";
        setFormData(prev => ({
          ...prev,
          avatar: `${apiBaseUrl}${response.data.avatarUrl}`,
        }));
      }
    } catch (error: any) {
      console.error("Ошибка загрузки аватара:", error);
      setErrors({ avatar: error.error || "Ошибка загрузки аватара" });
    } finally {
      setIsUploadingAvatar(false);
    }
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
        <div className="max-w-2xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <Button variant="ghost" size="sm" onClick={onBack}>
              <ArrowLeft className="h-5 w-5 mr-2" />
              Отмена
            </Button>
            <h1 className="text-xl">Редактировать профиль</h1>
            <div className="w-20" />
          </div>
        </div>
      </header>

      <main className="max-w-2xl mx-auto px-4 py-6">
        <form onSubmit={handleSubmit}>
          <Card className="p-6 space-y-6">
            {errors.general && (
              <div className="p-3 bg-red-50 border border-red-200 rounded text-red-700 text-sm">
                {errors.general}
              </div>
            )}

            <div className="flex flex-col items-center gap-4">
              <Avatar className="h-32 w-32">
                <AvatarImage src={formData.avatar} />
                <AvatarFallback className="bg-blue-100 text-blue-600 text-4xl">
                  <User className="h-16 w-16" />
                </AvatarFallback>
              </Avatar>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={handleAvatarChange}
              />
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={handleAvatarClick}
                disabled={isUploadingAvatar}
              >
                {isUploadingAvatar ? (
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                ) : (
                  <Upload className="h-4 w-4 mr-2" />
                )}
                {isUploadingAvatar ? "Загрузка..." : "Загрузить фото"}
              </Button>
              {errors.avatar && (
                <p className="text-sm text-red-500">{errors.avatar}</p>
              )}
              <p className="text-xs text-gray-500 text-center">
                Рекомендуемый размер: 400x400px
                <br />
                Формат: JPG, PNG, WebP (до 5 МБ)
              </p>
            </div>

            <div className="space-y-2">
              <Label htmlFor="name">
                Имя <span className="text-red-500">*</span>
              </Label>
              <Input
                id="name"
                type="text"
                placeholder="Введите ваше имя"
                value={formData.name}
                onChange={(e) => handleChange("name", e.target.value)}
                className={errors.name ? "border-red-500" : ""}
              />
              {errors.name && (
                <p className="text-sm text-red-500">{errors.name}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="role">
                Роль на платформе <span className="text-red-500">*</span>
              </Label>
              <Select
                value={formData.role}
                onValueChange={(value: any) => handleChange("role", value)}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="poster">Заказчик</SelectItem>
                  <SelectItem value="tasker">Исполнитель</SelectItem>
                  <SelectItem value="both">Заказчик и Исполнитель</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="bio">О себе</Label>
              <Textarea
                id="bio"
                placeholder="Расскажите о себе, своих навыках и опыте"
                value={formData.bio}
                onChange={(e) => handleChange("bio", e.target.value)}
                rows={4}
                className={errors.bio ? "border-red-500" : ""}
              />
              <p className="text-sm text-gray-500">
                {formData.bio.length}/500 символов
              </p>
              {errors.bio && (
                <p className="text-sm text-red-500">{errors.bio}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="location">Город</Label>
              <Input
                id="location"
                type="text"
                placeholder="Москва"
                value={formData.location}
                onChange={(e) => handleChange("location", e.target.value)}
                className={errors.location ? "border-red-500" : ""}
              />
              {errors.location && (
                <p className="text-sm text-red-500">{errors.location}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="phone">Телефон</Label>
              <Input
                id="phone"
                type="tel"
                placeholder="+7 (999) 123-45-67"
                value={formData.phone}
                onChange={(e) => handleChange("phone", e.target.value)}
                className={errors.phone ? "border-red-500" : ""}
              />
              {errors.phone && (
                <p className="text-sm text-red-500">{errors.phone}</p>
              )}
              <p className="text-sm text-gray-500">
                Телефон будет виден только после принятия вашего отклика
              </p>
            </div>

            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                placeholder="email@example.com"
                value={formData.email}
                disabled
                className="bg-gray-100"
              />
              <p className="text-sm text-gray-500">
                Email нельзя изменить
              </p>
            </div>

            <Card className="p-4 bg-blue-50 border-blue-200">
              <h3 className="text-sm mb-2">Конфиденциальность</h3>
              <ul className="text-sm text-gray-700 space-y-1">
                <li>Ваш телефон и email не публикуются в профиле</li>
                <li>Контакты становятся доступны только принятым исполнителям</li>
                <li>Вы можете изменить настройки приватности в любое время</li>
              </ul>
            </Card>

            <div className="flex gap-3 pt-4">
              <Button
                type="button"
                variant="outline"
                onClick={onBack}
                className="flex-1"
                disabled={isSaving}
              >
                Отмена
              </Button>
              <Button
                type="submit"
                className="flex-1 bg-blue-600 hover:bg-blue-700"
                disabled={isSaving}
              >
                {isSaving ? (
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                ) : (
                  <Save className="h-4 w-4 mr-2" />
                )}
                {isSaving ? "Сохранение..." : "Сохранить изменения"}
              </Button>
            </div>
          </Card>
        </form>
      </main>
    </div>
  );
}
