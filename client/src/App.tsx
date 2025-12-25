import { useEffect } from 'react'
import { useAppDispatch } from './store/hooks'
import { initializeSocket, disconnectSocket } from './store/slices/chatSlice'
import ChatContainer from './components/ChatContainer/ChatContainer'
import './App.css'

function App() {
  const dispatch = useAppDispatch()

  useEffect(() => {
    dispatch(initializeSocket())

    return () => {
      dispatch(disconnectSocket())
    }
  }, [dispatch])

  return (
    <div className="app">
      <header className="app-header">
        <h1>Foxford - Чат поддержки</h1>
      </header>
      <main className="app-main">
        <ChatContainer />
      </main>
    </div>
  )
}

export default App

