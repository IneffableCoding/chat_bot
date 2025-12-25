import { useCallback, useEffect, useRef } from 'react'
import { useAppDispatch, useAppSelector } from '../../store/hooks'
import { sendMessage, selectOption, setLoading } from '../../store/slices/chatSlice'
import MessageList from '../MessageList/MessageList'
import MessageInput from '../MessageInput/MessageInput'
import './ChatContainer.css'

const ChatContainer = () => {
  const dispatch = useAppDispatch()
  const { messages, isConnected, isLoading } = useAppSelector((state) => state.chat)
  const messagesEndRef = useRef<HTMLDivElement>(null)

  const scrollToBottom = useCallback(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [])

  useEffect(() => {
    scrollToBottom()
  }, [messages, scrollToBottom])

  useEffect(() => {
    if (isLoading) {
      const timer = setTimeout(() => {
        dispatch(setLoading(false))
      }, 1000)
      return () => clearTimeout(timer)
    }
  }, [isLoading, dispatch])

  const handleSendMessage = useCallback(
    (text: string) => {
      if (text.trim() && isConnected) {
        dispatch(sendMessage(text))
      }
    },
    [dispatch, isConnected]
  )

  const handleSelectOption = useCallback(
    (optionId: string) => {
      if (isConnected) {
        dispatch(selectOption(optionId))
      }
    },
    [dispatch, isConnected]
  )

  return (
    <div className="chat-container">
      <div className="chat-header">
        <div className="chat-status">
          <span className={`status-indicator ${isConnected ? 'connected' : 'disconnected'}`}></span>
          <span>{isConnected ? 'Подключено' : 'Подключение...'}</span>
        </div>
      </div>
      <MessageList messages={messages} onSelectOption={handleSelectOption} isLoading={isLoading} />
      <div ref={messagesEndRef} />
      <MessageInput onSendMessage={handleSendMessage} disabled={!isConnected || isLoading} />
    </div>
  )
}

export default ChatContainer

