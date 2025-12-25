import { configureStore } from '@reduxjs/toolkit'
import chatReducer from './slices/chatSlice'
import { socketMiddleware } from './middleware/socketMiddleware'

export const store = configureStore({
  reducer: {
    chat: chatReducer,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware().concat(socketMiddleware),
})

export type RootState = ReturnType<typeof store.getState>
export type AppDispatch = typeof store.dispatch

