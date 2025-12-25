import { Middleware } from '@reduxjs/toolkit'
import { io, Socket } from 'socket.io-client'
import { setSocket, setConnected, addMessage, Message } from '../slices/chatSlice'
import { AppDispatch, RootState } from '../store'

let socket: Socket | null = null

export const socketMiddleware: Middleware<{}, RootState, AppDispatch> = (store) => {
  return (next) => (action) => {
    // Инициализация socket при первом запуске
    if (action.type === 'chat/initializeSocket' && !socket) {
      socket = io(import.meta.env.VITE_SOCKET_URL || 'http://localhost:3001', {
        transports: ['websocket'],
        reconnection: true,
        reconnectionDelay: 1000,
        reconnectionAttempts: 5,
      })

      socket.on('connect', () => {
        console.log('Socket connected')
        store.dispatch(setConnected(true))
      })

      socket.on('disconnect', () => {
        console.log('Socket disconnected')
        store.dispatch(setConnected(false))
      })

      socket.on('message', (message: Message) => {
        console.log('Received message:', message)
        store.dispatch(addMessage(message))
        store.dispatch(setLoading(false))
      })

      socket.on('connect_error', (error) => {
        console.error('Socket connection error:', error)
        store.dispatch(setConnected(false))
      })

      store.dispatch(setSocket(socket))
      return next(action)
    }

    // Отключение socket
    if (action.type === 'chat/disconnectSocket' && socket) {
      socket.disconnect()
      socket = null
      store.dispatch(setSocket(null))
      store.dispatch(setConnected(false))
      return next(action)
    }

    return next(action)
  }
}

