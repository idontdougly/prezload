import { motion } from 'framer-motion'
import { Bot, User } from 'lucide-react'

export function ChatMessage({ message, animate = true }) {
  const isUser = message.role === 'user'

  const content = (
    <div className={`flex gap-3 ${isUser ? 'flex-row-reverse' : ''}`}>
      {/* Avatar */}
      <div
        className={`
          flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center
          ${isUser ? 'bg-action-blue text-white' : 'bg-gray-100 text-text-medium'}
        `}
      >
        {isUser ? <User className="w-4 h-4" /> : <Bot className="w-4 h-4" />}
      </div>

      {/* Message bubble */}
      <div
        className={`
          max-w-[80%] px-4 py-2.5 rounded-2xl
          ${isUser
            ? 'chat-message-user text-white rounded-br-md'
            : 'chat-message-ai text-text-high rounded-bl-md'
          }
        `}
      >
        <p className="text-sm leading-relaxed whitespace-pre-wrap">{message.content}</p>
        {message.timestamp && (
          <p className={`text-xs mt-1 ${isUser ? 'text-white/70' : 'text-text-light'}`}>
            {formatTime(message.timestamp)}
          </p>
        )}
      </div>
    </div>
  )

  if (animate) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
      >
        {content}
      </motion.div>
    )
  }

  return content
}

export function TypingIndicator() {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="flex gap-3"
    >
      <div className="flex-shrink-0 w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center">
        <Bot className="w-4 h-4 text-text-medium" />
      </div>
      <div className="bg-gray-100 px-4 py-3 rounded-2xl rounded-bl-md">
        <div className="typing-indicator flex gap-1">
          <span className="w-2 h-2 bg-text-medium rounded-full" />
          <span className="w-2 h-2 bg-text-medium rounded-full" />
          <span className="w-2 h-2 bg-text-medium rounded-full" />
        </div>
      </div>
    </motion.div>
  )
}

export function SystemMessage({ content }) {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="flex justify-center py-2"
    >
      <span className="text-xs text-text-light bg-gray-50 px-3 py-1 rounded-full">
        {content}
      </span>
    </motion.div>
  )
}

function formatTime(timestamp) {
  const date = new Date(timestamp)
  return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
}

export default ChatMessage
