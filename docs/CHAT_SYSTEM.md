# Система чатов платформы Reshim

## Обзор

Система чатов Reshim обеспечивает реальное время общения между заказчиками (posters) и исполнителями (taskers). Чат доступен только между участниками конкретной задачи после того, как исполнитель откликнулся на задачу.

## Архитектура

### Backend

- **WebSocket**: Socket.io для реального времени
- **База данных**: PostgreSQL с двумя основными таблицами
  - `conversations` - разговоры между участниками
  - `messages` - сообщения в разговорах
- **API**: RESTful endpoints для управления чатом
- **Авторизация**: JWT токены для WebSocket подключений

### Основные компоненты

```
backend/
├── src/
│   ├── socket/socket.ts              # Socket.io сервер и события
│   ├── services/chat/chat.service.ts # Бизнес-логика чата
│   ├── controllers/chat/             # HTTP контроллеры
│   ├── repositories/conversation.repository.ts # Работа с БД
│   └── routes/chat/chat.routes.ts    # API маршруты
```

## API Endpoints

### 1. Получить список разговоров пользователя

```http
GET /api/v1/conversations?page=1&limit=20
Authorization: Bearer {accessToken}
```

**Ответ:**
```json
{
  "success": true,
  "data": {
    "conversations": [
      {
        "id": "uuid",
        "task_id": "uuid",
        "task_title": "Название задачи",
        "poster_id": "uuid",
        "poster_name": "Имя заказчика",
        "poster_avatar": "url",
        "tasker_id": "uuid",
        "tasker_name": "Имя исполнителя",
        "tasker_avatar": "url",
        "unread_count": 3,
        "last_message_at": "2025-01-01T12:00:00Z",
        "created_at": "2025-01-01T10:00:00Z"
      }
    ],
    "total": 42,
    "page": 1,
    "limit": 20
  }
}
```

### 2. Начать новый разговор

```http
POST /api/v1/conversations/start
Authorization: Bearer {accessToken}
Content-Type: application/json

{
  "taskId": "uuid",
  "taskerId": "uuid"
}
```

**Ответ:**
```json
{
  "success": true,
  "data": {
    "id": "uuid",
    "task_id": "uuid",
    "task_title": "Название задачи",
    "poster_name": "Имя заказчика",
    "tasker_name": "Имя исполнителя",
    "unread_count": 0
  }
}
```

### 3. Получить сообщения разговора

```http
GET /api/v1/conversations/{conversationId}/messages?page=1&limit=50
Authorization: Bearer {accessToken}
```

**Ответ:**
```json
{
  "success": true,
  "data": [
    {
      "id": "uuid",
      "conversation_id": "uuid",
      "sender_id": "uuid",
      "sender_name": "Имя отправителя",
      "sender_avatar": "url",
      "content": "Текст сообщения",
      "is_read": false,
      "created_at": "2025-01-01T12:00:00Z"
    }
  ]
}
```

### 4. Отправить сообщение

```http
POST /api/v1/conversations/{conversationId}/messages
Authorization: Bearer {accessToken}
Content-Type: application/json

{
  "content": "Текст сообщения"
}
```

**Ответ:**
```json
{
  "success": true,
  "data": {
    "id": "uuid",
    "conversation_id": "uuid",
    "sender_id": "uuid",
    "sender_name": "Ваше имя",
    "content": "Текст сообщения",
    "is_read": false,
    "created_at": "2025-01-01T12:00:00Z"
  }
}
```

### 5. Пометить сообщения как прочитанные

```http
POST /api/v1/conversations/{conversationId}/read
Authorization: Bearer {accessToken}
```

**Ответ:**
```json
{
  "success": true,
  "message": "Сообщения помечены как прочитанные"
}
```

### 6. Получить количество непрочитанных сообщений

```http
GET /api/v1/conversations/unread-count
Authorization: Bearer {accessToken}
```

**Ответ:**
```json
{
  "success": true,
  "data": {
    "count": 5
  }
}
```

## WebSocket События

### Подключение к Socket.io

```javascript
import { io } from 'socket.io-client';

const socket = io('http://localhost:8000', {
  auth: {
    token: accessToken // JWT токен
  },
  transports: ['websocket', 'polling']
});
```

### События от клиента к серверу

#### 1. Присоединиться к разговору

```javascript
socket.emit('join_conversation', conversationId);
```

#### 2. Покинуть разговор

```javascript
socket.emit('leave_conversation', conversationId);
```

#### 3. Индикатор печати

```javascript
// Начать печать
socket.emit('typing', conversationId);

// Остановить печать
socket.emit('stop_typing', conversationId);
```

### События от сервера к клиенту

#### 1. Подключение успешно

```javascript
socket.on('connected', ({ userId }) => {
  console.log('Подключено:', userId);
});
```

#### 2. Новое сообщение

```javascript
socket.on('new_message', (message) => {
  console.log('Новое сообщение:', message);
  // Обновить UI
});
```

#### 3. Уведомление о новом сообщении

```javascript
socket.on('new_message_notification', ({ conversationId, message }) => {
  console.log('Уведомление о сообщении');
  // Показать уведомление
});
```

#### 4. Сообщения прочитаны

```javascript
socket.on('messages_read', ({ conversationId, readBy }) => {
  console.log('Сообщения прочитаны пользователем:', readBy);
  // Обновить статус сообщений
});
```

#### 5. Пользователь печатает

```javascript
socket.on('user_typing', ({ conversationId, userId }) => {
  console.log('Пользователь печатает');
  // Показать индикатор
});
```

#### 6. Пользователь перестал печатать

```javascript
socket.on('user_stop_typing', ({ conversationId, userId }) => {
  console.log('Пользователь перестал печатать');
  // Скрыть индикатор
});
```

## Реализация Frontend

### 1. Создание Socket.io клиента

```typescript
// lib/socket.ts
import { io, Socket } from 'socket.io-client';

let socket: Socket | null = null;

export const initSocket = (token: string): Socket => {
  if (socket?.connected) {
    return socket;
  }

  socket = io(process.env.NEXT_PUBLIC_SOCKET_URL || 'http://localhost:8000', {
    auth: { token },
    transports: ['websocket', 'polling'],
  });

  return socket;
};

export const getSocket = (): Socket | null => socket;

export const disconnectSocket = () => {
  if (socket) {
    socket.disconnect();
    socket = null;
  }
};
```

### 2. API клиент для чата

```typescript
// lib/api/chat.ts
import api from './client';

export const chatApi = {
  // Получить список разговоров
  getConversations: async (page = 1, limit = 20) => {
    const response = await api.get('/conversations', {
      params: { page, limit }
    });
    return response.data.data;
  },

  // Начать новый разговор
  startConversation: async (taskId: string, taskerId: string) => {
    const response = await api.post('/conversations/start', {
      taskId,
      taskerId
    });
    return response.data.data;
  },

  // Получить сообщения
  getMessages: async (conversationId: string, page = 1) => {
    const response = await api.get(`/conversations/${conversationId}/messages`, {
      params: { page, limit: 50 }
    });
    return response.data.data;
  },

  // Отправить сообщение
  sendMessage: async (conversationId: string, content: string) => {
    const response = await api.post(`/conversations/${conversationId}/messages`, {
      content
    });
    return response.data.data;
  },

  // Пометить как прочитанное
  markAsRead: async (conversationId: string) => {
    await api.post(`/conversations/${conversationId}/read`);
  },

  // Количество непрочитанных
  getUnreadCount: async () => {
    const response = await api.get('/conversations/unread-count');
    return response.data.data.count;
  }
};
```

### 3. Компонент списка разговоров

```typescript
// components/ConversationList.tsx
'use client';

import { useEffect, useState } from 'react';
import { chatApi } from '@/lib/api/chat';

export default function ConversationList() {
  const [conversations, setConversations] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadConversations();
  }, []);

  const loadConversations = async () => {
    try {
      const data = await chatApi.getConversations();
      setConversations(data.conversations);
    } catch (error) {
      console.error('Ошибка загрузки разговоров:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <div>Загрузка...</div>;

  return (
    <div className="space-y-4">
      {conversations.map((conv) => (
        <div key={conv.id} className="p-4 border rounded-lg">
          <h3>{conv.task_title}</h3>
          <p>С: {conv.poster_id === userId ? conv.tasker_name : conv.poster_name}</p>
          {conv.unread_count > 0 && (
            <span className="badge">{conv.unread_count}</span>
          )}
        </div>
      ))}
    </div>
  );
}
```

### 4. Компонент чата с Socket.io

```typescript
// components/Chat.tsx
'use client';

import { useEffect, useState } from 'react';
import { chatApi } from '@/lib/api/chat';
import { getSocket, initSocket } from '@/lib/socket';

export default function Chat({ conversationId, token }) {
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState('');
  const [isTyping, setIsTyping] = useState(false);

  useEffect(() => {
    // Инициализация Socket.io
    const socket = initSocket(token);

    // Присоединиться к разговору
    socket.emit('join_conversation', conversationId);

    // Слушать новые сообщения
    socket.on('new_message', (message) => {
      setMessages(prev => [...prev, message]);
    });

    // Слушать индикатор печати
    socket.on('user_typing', () => {
      setIsTyping(true);
    });

    socket.on('user_stop_typing', () => {
      setIsTyping(false);
    });

    // Загрузить сообщения
    loadMessages();

    return () => {
      socket.emit('leave_conversation', conversationId);
    };
  }, [conversationId]);

  const loadMessages = async () => {
    const data = await chatApi.getMessages(conversationId);
    setMessages(data);
  };

  const sendMessage = async () => {
    if (!newMessage.trim()) return;

    await chatApi.sendMessage(conversationId, newMessage);
    setNewMessage('');
  };

  const handleTyping = () => {
    const socket = getSocket();
    socket?.emit('typing', conversationId);

    // Остановить через 3 секунды
    setTimeout(() => {
      socket?.emit('stop_typing', conversationId);
    }, 3000);
  };

  return (
    <div className="chat-container">
      <div className="messages">
        {messages.map(msg => (
          <div key={msg.id}>
            <strong>{msg.sender_name}:</strong> {msg.content}
          </div>
        ))}
        {isTyping && <div>Печатает...</div>}
      </div>

      <div className="input-area">
        <input
          value={newMessage}
          onChange={(e) => {
            setNewMessage(e.target.value);
            handleTyping();
          }}
          placeholder="Введите сообщение..."
        />
        <button onClick={sendMessage}>Отправить</button>
      </div>
    </div>
  );
}
```

## Безопасность

### 1. Авторизация

- Все Socket.io подключения требуют JWT токен
- API endpoints защищены middleware аутентификации
- Пользователи могут видеть только свои разговоры

### 2. Валидация

- Сообщения ограничены 5000 символами
- Проверка прав доступа к разговорам
- SQL injection защита через параметризованные запросы

### 3. Rate Limiting

- API endpoints имеют ограничение на количество запросов
- Защита от спама сообщениями

## Производительность

### Оптимизации

1. **Пагинация**: Все списки поддерживают пагинацию
2. **Индексы БД**: Настроены индексы для быстрых запросов
3. **WebSocket**: Использование комнат для целевой доставки сообщений
4. **Кеширование**: Количество непрочитанных сообщений может кешироваться

## Примеры использования

### Полный flow создания чата

```typescript
// 1. Пользователь откликается на задачу
await offerApi.createOffer(taskId, { price: 1000 });

// 2. Начать разговор
const conversation = await chatApi.startConversation(taskId, taskerId);

// 3. Подключиться к Socket.io
const socket = initSocket(accessToken);
socket.emit('join_conversation', conversation.id);

// 4. Отправить сообщение
await chatApi.sendMessage(conversation.id, 'Здравствуйте!');

// 5. Слушать ответы
socket.on('new_message', (message) => {
  console.log('Новое сообщение:', message);
});
```

## Troubleshooting

### Socket.io не подключается

```javascript
// Проверить токен
const socket = io(url, {
  auth: { token: accessToken },
  reconnection: true,
  reconnectionDelay: 1000,
  reconnectionAttempts: 5
});

socket.on('connect_error', (error) => {
  console.error('Ошибка подключения:', error.message);
});
```

### Сообщения не приходят в реальном времени

1. Убедитесь, что присоединились к разговору: `socket.emit('join_conversation', id)`
2. Проверьте, что слушаете событие: `socket.on('new_message', callback)`
3. Проверьте логи backend на наличие ошибок

### Старые сообщения не загружаются

- Проверьте пагинацию: `chatApi.getMessages(id, page)`
- Убедитесь, что пользователь является участником разговора

## Дальнейшее развитие

### Возможные улучшения

1. **Типизация сообщений**: Отправка файлов, изображений, голосовых
2. **Групповые чаты**: Чаты с несколькими участниками
3. **Шифрование**: End-to-end шифрование сообщений
4. **Push уведомления**: Уведомления о новых сообщениях
5. **История**: Поиск по истории сообщений
6. **Реакции**: Эмодзи-реакции на сообщения
7. **Статусы**: Онлайн/оффлайн статусы пользователей
