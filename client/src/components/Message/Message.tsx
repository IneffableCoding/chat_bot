import { useCallback } from 'react'
import { Message as MessageType } from '../../store/slices/chatSlice'
import './Message.css'

interface MessageProps {
  message: MessageType
  onSelectOption: (optionId: string) => void
}

const Message = ({ message, onSelectOption }: MessageProps) => {
  const isUser = message.sender === 'user'
  const formattedTime = new Date(message.timestamp).toLocaleTimeString('ru-RU', {
    hour: '2-digit',
    minute: '2-digit',
  })

  const handleOptionClick = useCallback(
    (optionId: string) => {
      onSelectOption(optionId)
    },
    [onSelectOption]
  )

  return (
    <div className={`message ${isUser ? 'user' : 'bot'}`}>
      <div className="message-content">
        <div className="message-text">{message.text}</div>
        {message.options && message.options.length > 0 && (
          <div className="message-options">
            {message.options.map((option) => (
              <button
                key={option.id}
                className="option-button"
                onClick={() => handleOptionClick(option.id)}
              >
                {option.text}
              </button>
            ))}
          </div>
        )}
        <div className="message-time">{formattedTime}</div>
      </div>
    </div>
  )
}

export default Message

