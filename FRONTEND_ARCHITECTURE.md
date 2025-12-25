# 🏗️ Архитектура фронтенда чат-бота

## 📋 Общая структура

Фронтенд построен на **React + TypeScript + Redux Toolkit + Socket.IO Client** с использованием паттернов, описанных в вашем резюме.

## 🎯 Архитектурные решения

### 1. **Redux Toolkit для управления состоянием**

#### Почему Redux?

- Централизованное управление состоянием чата
- Предсказуемые обновления UI
- Легкая интеграция с WebSocket через middleware
- Соответствует вашему опыту работы с Redux в Foxford

#### Структура состояния (`chatSlice.ts`):

```typescript
interface ChatState {
  messages: Message[]; // Массив всех сообщений
  socket: Socket | null; // Экземпляр socket.io клиента
  isConnected: boolean; // Статус подключения
  isLoading: boolean; // Индикатор загрузки ответа
}
```

### 2. **Redux Middleware для WebSocket**

#### Проблема, которую решает middleware:

В Redux нельзя напрямую изменять состояние в обработчиках событий socket (они выполняются асинхронно). Middleware решает это, перехватывая actions и управляя socket соединением.

#### Как работает `socketMiddleware.ts`:

```typescript
// 1. Перехватывает action 'chat/initializeSocket'
if (action.type === "chat/initializeSocket" && !socket) {
  // 2. Создает socket соединение
  socket = io("http://localhost:3001", {
    transports: ["websocket"],
    reconnection: true, // Автоматическое переподключение
  });

  // 3. Подписывается на события socket
  socket.on("connect", () => {
    store.dispatch(setConnected(true)); // Обновляет состояние
  });

  socket.on("message", (message) => {
    store.dispatch(addMessage(message)); // Добавляет сообщение в state
  });
}
```

**Преимущества:**

- Изоляция логики WebSocket от компонентов
- Централизованная обработка событий
- Автоматическое переподключение при обрыве связи

### 3. **Компонентная архитектура**

#### Иерархия компонентов:

```
App (корневой компонент)
  └── ChatContainer (контейнер чата)
      ├── MessageList (список сообщений)
      │   └── Message (отдельное сообщение)
      └── MessageInput (поле ввода)
```

#### Принцип Single Responsibility (SOLID):

Каждый компонент отвечает за одну задачу:

- `App` - инициализация socket при монтировании
- `ChatContainer` - управление состоянием чата и координация компонентов
- `MessageList` - отображение списка сообщений
- `Message` - отображение одного сообщения с опциями
- `MessageInput` - ввод и отправка сообщений

## 🔄 Поток данных

### Инициализация:

```
1. main.tsx
   └── Provider оборачивает App в Redux store

2. App.tsx (useEffect)
   └── dispatch(initializeSocket())
       └── socketMiddleware перехватывает action
           └── Создает socket.io соединение
               └── Подписывается на события
                   └── dispatch(setConnected(true))
```

### Отправка сообщения:

```
1. Пользователь вводит текст в MessageInput
   └── handleSend() вызывает onSendMessage(text)

2. ChatContainer.handleSendMessage()
   └── dispatch(sendMessage(text))
       └── chatSlice отправляет через socket.emit('message', ...)

3. Сервер обрабатывает и отправляет ответ
   └── socket.on('message') в middleware
       └── dispatch(addMessage(message))
           └── Redux обновляет state.messages
               └── React перерисовывает MessageList
```

### Выбор опции (кнопка):

```
1. Пользователь кликает кнопку опции в Message
   └── handleOptionClick(optionId)
       └── ChatContainer.handleSelectOption()
           └── dispatch(selectOption(optionId))
               └── socket.emit('selectOption', ...)
                   └── Сервер обрабатывает и отправляет ответ
                       └── (аналогично отправке сообщения)
```

## ⚡ Оптимизации производительности

### 1. **useCallback для мемоизации обработчиков**

```typescript
// ChatContainer.tsx
const handleSendMessage = useCallback(
  (text: string) => {
    if (text.trim() && isConnected) {
      dispatch(sendMessage(text));
    }
  },
  [dispatch, isConnected] // Зависимости
);
```

**Зачем:** Предотвращает создание новой функции при каждом рендере, что важно для передачи в дочерние компоненты.

### 2. **Автоматическая прокрутка к последнему сообщению**

```typescript
const messagesEndRef = useRef<HTMLDivElement>(null);

useEffect(() => {
  scrollToBottom(); // Прокручивает при изменении messages
}, [messages, scrollToBottom]);
```

**Зачем:** Пользователь всегда видит последнее сообщение.

### 3. **Условный рендеринг опций**

```typescript
{
  message.options && message.options.length > 0 && (
    <div className="message-options">
      {message.options.map((option) => (
        <button onClick={() => handleOptionClick(option.id)}>
          {option.text}
        </button>
      ))}
    </div>
  );
}
```

**Зачем:** Опции отображаются только если они есть в сообщении.

## 🎨 Управление состоянием UI

### Индикатор загрузки:

```typescript
// При отправке сообщения
dispatch(sendMessage(text)); // Устанавливает isLoading = true

// При получении ответа
socket.on("message", (message) => {
  dispatch(addMessage(message));
  dispatch(setLoading(false)); // Скрывает индикатор
});
```

### Статус подключения:

```typescript
// В ChatContainer
<span className={`status-indicator ${isConnected ? 'connected' : 'disconnected'}`}></span>
<span>{isConnected ? 'Подключено' : 'Подключение...'}</span>
```

## 🔌 WebSocket интеграция

### Настройка соединения:

```typescript
socket = io("http://localhost:3001", {
  transports: ["websocket"], // Только WebSocket (не polling)
  reconnection: true, // Автопереподключение
  reconnectionDelay: 1000, // Задержка 1 сек
  reconnectionAttempts: 5, // Максимум 5 попыток
});
```

### Обработка событий:

```typescript
socket.on("connect", () => {
  // Успешное подключение
  store.dispatch(setConnected(true));
});

socket.on("disconnect", () => {
  // Потеря соединения
  store.dispatch(setConnected(false));
});

socket.on("message", (message) => {
  // Получено новое сообщение
  store.dispatch(addMessage(message));
});

socket.on("connect_error", (error) => {
  // Ошибка подключения
  console.error("Socket connection error:", error);
});
```

### Отправка данных:

```typescript
// Отправка текстового сообщения
socket.emit("message", {
  text: "Привет",
  userId: "user-123",
});

// Отправка выбранной опции
socket.emit("selectOption", {
  optionId: "courses",
  userId: "user-123",
});
```

## 📱 Адаптивность

### Медиа-запросы в CSS:

```css
@media (max-width: 768px) {
  .chat-container {
    height: 100vh;
    border-radius: 0;
  }

  .message-content {
    max-width: 85%; /* Больше места на мобильных */
  }
}
```

**Поддержка:** От 320px (iPhone SE) до 5K мониторов.

## 🛡️ Обработка ошибок

### Валидация перед отправкой:

```typescript
const handleSend = useCallback(() => {
  if (inputValue.trim() && !disabled) {
    // Проверка на пустоту и статус
    onSendMessage(inputValue.trim());
    setInputValue("");
  }
}, [inputValue, onSendMessage, disabled]);
```

### Блокировка UI при отключении:

```typescript
<MessageInput
  disabled={!isConnected || isLoading} // Неактивен если нет соединения
/>
```

## 🎯 Ключевые паттерны из вашего опыта

### 1. **Разделение ответственности (SOLID)**

- UI компоненты отделены от логики
- Redux управляет состоянием
- Middleware обрабатывает WebSocket

### 2. **Мемоизация с useCallback**

- Предотвращает лишние рендеры
- Оптимизация производительности

### 3. **Типизация TypeScript**

- Строгая типизация всех данных
- Интерфейсы для сообщений и состояния

### 4. **Автоматическое переподключение**

- Устойчивость к обрывам связи
- Прозрачное восстановление соединения

## 📊 Сравнение с вашим опытом в Foxford

| Аспект           | Foxford (из резюме)         | Этот проект         |
| ---------------- | --------------------------- | ------------------- |
| **WebSocket**    | socket.io-client            | ✅ socket.io-client |
| **Redux**        | Redux для состояния         | ✅ Redux Toolkit    |
| **useCallback**  | Мемоизация обработчиков     | ✅ Применено        |
| **TypeScript**   | Строгая типизация           | ✅ Полная типизация |
| **Адаптивность** | Медиа-запросы, BrowserStack | ✅ Медиа-запросы    |
| **Оптимизация**  | useMemo, useCallback        | ✅ useCallback      |

## 🚀 Преимущества архитектуры

1. **Масштабируемость** - легко добавлять новые функции
2. **Поддерживаемость** - четкое разделение ответственности
3. **Производительность** - оптимизации через useCallback
4. **Надежность** - автоматическое переподключение
5. **Типобезопасность** - TypeScript предотвращает ошибки

## 🔍 Отладка

### Логирование в консоли:

```typescript
socket.on("connect", () => {
  console.log("Socket connected"); // Видно в DevTools
});

socket.on("message", (message) => {
  console.log("Received message:", message);
});
```

### Chrome DevTools:

- **Console** - логи socket событий
- **Network** - WebSocket соединение (WS фильтр)
- **Redux DevTools** - состояние Redux (если установлено расширение)
