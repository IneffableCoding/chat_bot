import express from 'express';
import { createServer } from 'http';
import { Server } from 'socket.io';
import cors from 'cors';
import { ChatBot, BotConfig } from './chatbot';
import * as fs from 'fs';
import * as path from 'path';

const botConfigPath = path.join(__dirname, 'bot-config.json');
const botConfig: BotConfig = JSON.parse(fs.readFileSync(botConfigPath, 'utf-8'));

const app = express();
const httpServer = createServer(app);
const io = new Server(httpServer, {
  cors: {
    origin: process.env.CLIENT_URL || "http://localhost:5173",
    methods: ["GET", "POST"]
  }
});

app.use(cors());
app.use(express.json());

const chatbot = new ChatBot(botConfig);

io.on('connection', (socket) => {
  console.log('Пользователь подключился:', socket.id);

  // Отправка приветственного сообщения
  socket.emit('message', {
    id: Date.now().toString(),
    text: chatbot.getWelcomeMessage(),
    sender: 'bot',
    timestamp: new Date().toISOString()
  });

  // Обработка сообщений от клиента
  socket.on('message', (data: { text: string; userId?: string }) => {
    const userId = socket.id; // Используем socket.id как постоянный userId
    const userMessage = {
      id: Date.now().toString(),
      text: data.text,
      sender: 'user',
      timestamp: new Date().toISOString()
    };

    console.log('Получено сообщение:', data.text, 'от пользователя:', userId);

    // Отправляем сообщение пользователя обратно (для отображения)
    socket.emit('message', userMessage);

    // Обрабатываем сообщение ботом
    setTimeout(() => {
      const botResponse = chatbot.processMessage(data.text, userId);
      console.log('Ответ бота:', botResponse.text);
      socket.emit('message', {
        id: (Date.now() + 1).toString(),
        text: botResponse.text,
        sender: 'bot',
        timestamp: new Date().toISOString(),
        options: botResponse.options
      });
    }, 500); // Небольшая задержка для реалистичности
  });

  // Обработка выбора опции
  socket.on('selectOption', (data: { optionId: string; userId?: string }) => {
    const userId = socket.id; // Используем socket.id как постоянный userId
    console.log('Выбрана опция:', data.optionId, 'от пользователя:', userId);
    const botResponse = chatbot.processOption(data.optionId, userId);
    console.log('Ответ бота на опцию:', botResponse.text);
    socket.emit('message', {
      id: Date.now().toString(),
      text: botResponse.text,
      sender: 'bot',
      timestamp: new Date().toISOString(),
      options: botResponse.options
    });
  });

  socket.on('disconnect', () => {
    console.log('Пользователь отключился:', socket.id);
  });
});

const PORT = process.env.PORT || 3001;
httpServer.listen(PORT, () => {
  console.log(`🚀 WebSocket сервер запущен на порту ${PORT}`);
});

