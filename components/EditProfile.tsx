import { useState, useEffect, useRef } from "react";
import Cookies from 'js-cookie';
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

const BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL || "/api/v1";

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
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploadingAvatar, setUploadingAvatar] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const fetchUserData = async () => {
      try {
        const token = Cookies.get('access');
        if (!token) {
          onBack();
          return;
        }

        const response = await fetch(`${BASE_URL}/auth/me`, {
          headers: {
            'Authorization': `Bearer ${token}`,
          },
        });

        if (response.ok) {
          const data = await response.json();
          if (data.success && data.data) {
            setFormData({
              name: data.data.name || "",
              bio: data.data.bio || "",
              location: data.data.location || "",
              phone: data.data.phone || "",
              email: data.data.email || "",
              role: data.data.role || "both",
              avatar: data.data.avatar_url || undefined,
            });
          }
        }
      } catch (err) {
        console.error("Ошибка загрузки профиля:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchUserData();
  }, [onBack]);

  const handleChange = (field: keyof EditProfileData, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    // Очищаем ошибку при изменении поля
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

    if (!formData.location.trim()) {
      newErrors.location = "Укажите город";
    }

    if (!formData.phone.trim()) {
      newErrors.phone = "Введите номер телефона";
    }

    if (!formData.email.trim()) {
      newErrors.email = "Введите email";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      newErrors.email = "Введите корректный email";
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
      setSaving(true);
      const token = Cookies.get('access');
      if (!token) {
        setErrors({ submit: "Требуется авторизация" });
        return;
      }

      const response = await fetch(`${BASE_URL}/users/profile`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify({
          name: formData.name,
          bio: formData.bio,
          location: formData.location,
          phone: formData.phone,
          role: formData.role,
        }),
      });

      const data = await response.json();

      if (response.ok && data.success) {
        onSave(formData);
      } else {
        setErrors({ submit: data.message || "Не удалось сохранить профиль" });
      }
    } catch (err) {
      console.error("Ошибка сохранения профиля:", err);
      setErrors({ submit: "Ошибка сети. Попробуйте позже." });
    } finally {
      setSaving(false);
    }
  };

  const handleAvatarClick = () => {
    fileInputRef.current?.click();
  };

  const handleAvatarUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      setErrors({ avatar: "Выберите изображение" });
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setErrors({ avatar: "Размер файла не должен превышать 5MB" });
      return;
    }

    try {
      setUploadingAvatar(true);
      setErrors({});
      const token = Cookies.get('access');
      if (!token) return;

      const urlResponse = await fetch(`${BASE_URL}/storage/upload-url`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify({
          filename: file.name,
          contentType: file.type,
          folder: 'avatars',
        }),
      });

      const urlData = await urlResponse.json();
      if (!urlResponse.ok || !urlData.success) {
        throw new Error(urlData.message || "Не удалось получить URL для загрузки");
      }

      await fetch(urlData.data.uploadUrl, {
        method: 'PUT',
        body: file,
        headers: {
          'Content-Type': file.type,
        },
      });

      const avatarResponse = await fetch(`${BASE_URL}/users/avatar`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify({
          avatar_url: urlData.data.publicUrl,
        }),
      });

      const avatarData = await avatarResponse.json();
      if (avatarResponse.ok && avatarData.success) {
        setFormData(prev => ({ ...prev, avatar: urlData.data.publicUrl }));
      } else {
        throw new Error(avatarData.message || "Не удалось обновить аватар");
      }
    } catch (err) {
      console.error("Ошибка загрузки аватара:", err);
      setErrors({ avatar: err instanceof Error ? err.message : "Ошибка загрузки" });
    } finally {
      setUploadingAvatar(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="h-12 w-12 animate-spin text-blue-600 mx-auto mb-4" />
          <p className="text-gray-600">Загрузка профиля...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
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

      {/* Main Content */}
      <main className="max-w-2xl mx-auto px-4 py-6">
        <form onSubmit={handleSubmit}>
          <Card className="p-6 space-y-6">
            {/* Avatar */}
            <div className="flex flex-col items-center gap-4">
              <Avatar className="h-32 w-32">
                <AvatarImage src={formData.avatar} />
                <AvatarFallback className="bg-blue-100 text-blue-600 text-4xl">
                  <User className="h-16 w-16" />
                </AvatarFallback>
              </Avatar>
              <input
                type="file"
                ref={fileInputRef}
                onChange={handleAvatarUpload}
                accept="image/*"
                className="hidden"
              />
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={handleAvatarClick}
                disabled={uploadingAvatar}
              >
                {uploadingAvatar ? (
                  <>
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                    Загрузка...
                  </>
                ) : (
                  <>
                    <Upload className="h-4 w-4 mr-2" />
                    Загрузить фото
                  </>
                )}
              </Button>
              {errors.avatar && (
                <p className="text-sm text-red-500">{errors.avatar}</p>
              )}
              <p className="text-xs text-gray-500 text-center">
                Рекомендуемый размер: 400x400px
                <br />
                Формат: JPG, PNG (до 5MB)
              </p>
            </div>

            {/* Name */}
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

            {/* Role */}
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

            {/* Bio */}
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

            {/* Location */}
            <div className="space-y-2">
              <Label htmlFor="location">
                Город <span className="text-red-500">*</span>
              </Label>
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

            {/* Phone */}
            <div className="space-y-2">
              <Label htmlFor="phone">
                Телефон <span className="text-red-500">*</span>
              </Label>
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

            {/* Email */}
            <div className="space-y-2">
              <Label htmlFor="email">
                Email <span className="text-red-500">*</span>
              </Label>
              <Input
                id="email"
                type="email"
                placeholder="email@example.com"
                value={formData.email}
                onChange={(e) => handleChange("email", e.target.value)}
                className={errors.email ? "border-red-500" : ""}
              />
              {errors.email && (
                <p className="text-sm text-red-500">{errors.email}</p>
              )}
            </div>

            {/* Info Card */}
            <Card className="p-4 bg-blue-50 border-blue-200">
              <h3 className="text-sm mb-2">ℹ️ Конфиденциальность</h3>
              <ul className="text-sm text-gray-700 space-y-1">
                <li>• Ваш телефон и email не публикуются в профиле</li>
                <li>• Контакты становятся доступны только принятым исполнителям</li>
                <li>• Вы можете изменить настройки приватности в любое время</li>
              </ul>
            </Card>

            {/* Submit Error */}
            {errors.submit && (
              <p className="text-sm text-red-500 text-center">{errors.submit}</p>
            )}

            {/* Actions */}
            <div className="flex gap-3 pt-4">
              <Button
                type="button"
                variant="outline"
                onClick={onBack}
                className="flex-1"
                disabled={saving}
              >
                Отмена
              </Button>
              <Button
                type="submit"
                className="flex-1 bg-blue-600 hover:bg-blue-700"
                disabled={saving || loading}
              >
                {saving ? (
                  <>
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                    Сохранение...
                  </>
                ) : (
                  <>
                    <Save className="h-4 w-4 mr-2" />
                    Сохранить изменения
                  </>
                )}
              </Button>
            </div>
          </Card>
        </form>
      </main>
    </div>
  );
}
