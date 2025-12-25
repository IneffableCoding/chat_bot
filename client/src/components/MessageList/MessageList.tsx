import { useCallback } from 'react'
import Message from '../Message/Message'
import { Message as MessageType } from '../../store/slices/chatSlice'
import './MessageList.css'

interface MessageListProps {
  messages: MessageType[]
  onSelectOption: (optionId: string) => void
  isLoading: boolean
}

const MessageList = ({ messages, onSelectOption, isLoading }: MessageListProps) => {
  const handleOptionClick = useCallback(
    (optionId: string) => {
      onSelectOption(optionId)
    },
    [onSelectOption]
  )

  if (messages.length === 0) {
    return (
      <div className="message-list empty">
        <p>Начните диалог с ботом поддержки</p>
      </div>
    )
  }

  return (
    <div className="message-list">
      {messages.map((message) => (
        <Message key={message.id} message={message} onSelectOption={handleOptionClick} />
      ))}
      {isLoading && (
        <div className="message bot">
          <div className="message-content">
            <div className="typing-indicator">
              <span></span>
              <span></span>
              <span></span>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default MessageList

