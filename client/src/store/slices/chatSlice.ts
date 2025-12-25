import { createSlice, PayloadAction } from '@reduxjs/toolkit'
import { io, Socket } from 'socket.io-client'

export interface Message {
  id: string
  text: string
  sender: 'user' | 'bot'
  timestamp: string
  options?: Array<{
    id: string
    text: string
  }>
}

interface ChatState {
  messages: Message[]
  socket: Socket | null
  isConnected: boolean
  isLoading: boolean
}

const initialState: ChatState = {
  messages: [],
  socket: null,
  isConnected: false,
  isLoading: false,
}

const chatSlice = createSlice({
  name: 'chat',
  initialState,
  reducers: {
    setSocket: (state, action: PayloadAction<Socket | null>) => {
      state.socket = action.payload
    },
    setConnected: (state, action: PayloadAction<boolean>) => {
      state.isConnected = action.payload
    },
    addMessage: (state, action: PayloadAction<Message>) => {
      state.messages.push(action.payload)
    },
    sendMessage: (state, action: PayloadAction<string>) => {
      if (state.socket && state.isConnected) {
        state.isLoading = true
        state.socket.emit('message', {
          text: action.payload,
          userId: 'user-' + Date.now(),
        })
      }
    },
    selectOption: (state, action: PayloadAction<string>) => {
      if (state.socket && state.isConnected) {
        state.isLoading = true
        state.socket.emit('selectOption', {
          optionId: action.payload,
          userId: 'user-' + Date.now(),
        })
      }
    },
    setLoading: (state, action: PayloadAction<boolean>) => {
      state.isLoading = action.payload
    },
    clearMessages: (state) => {
      state.messages = []
    },
    initializeSocket: () => {
      // Это действие триггерит middleware для инициализации socket
    },
    disconnectSocket: () => {
      // Это действие триггерит middleware для отключения socket
    },
  },
})

export const {
  setSocket,
  setConnected,
  addMessage,
  sendMessage,
  selectOption,
  setLoading,
  clearMessages,
  initializeSocket,
  disconnectSocket,
} = chatSlice.actions

export default chatSlice.reducer

