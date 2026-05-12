import { useState, useEffect, useRef } from 'react'
import { motion } from 'framer-motion'
import { Send, Sparkles, X } from 'lucide-react'
import { ChatMessage, TypingIndicator } from '../shared/ChatMessage'
import { AgentPill } from '../shared/AgentPills'
import { useDocument } from '../../contexts/DocumentContext'
import { processMessage, isInitialized } from '../../services/gemini'

export function AgentSidebar({ onClose }) {
  const [message, setMessage] = useState('')
  const [localMessages, setLocalMessages] = useState([])
  const chatEndRef = useRef(null)

  const {
    documentStructure,
    fieldValues,
    isProcessing,
    setProcessing,
    updateFieldsFromExtraction,
    chatMessages,
    addChatMessage,
  } = useDocument()

  // Initialize with welcome message
  useEffect(() => {
    if (localMessages.length === 0) {
      setLocalMessages([{
        role: 'assistant',
        content: "I'm here to help fill in your document. Just tell me the information and I'll extract the relevant details automatically.",
        timestamp: Date.now(),
      }])
    }
  }, [])

  // Scroll to bottom on new messages
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [localMessages])

  const handleSendMessage = async () => {
    if (!message.trim() || isProcessing || !isInitialized()) return

    const userMessage = message.trim()
    setMessage('')

    // Add user message
    const userMsg = {
      role: 'user',
      content: userMessage,
      timestamp: Date.now(),
    }
    setLocalMessages(prev => [...prev, userMsg])
    addChatMessage(userMsg)

    setProcessing(true)

    try {
      const result = await processMessage(
        userMessage,
        documentStructure?.name || 'document',
        documentStructure,
        fieldValues,
        [...chatMessages, ...localMessages]
      )

      // Add AI response
      const aiMsg = {
        role: 'assistant',
        content: result.response,
        timestamp: Date.now(),
      }
      setLocalMessages(prev => [...prev, aiMsg])
      addChatMessage(aiMsg)

      // Update fields from extractions
      if (result.extractions && Object.keys(result.extractions).length > 0) {
        updateFieldsFromExtraction(result.extractions)

        // Add extraction notification
        const extractedCount = Object.keys(result.extractions).length
        setLocalMessages(prev => [...prev, {
          role: 'system',
          content: `Extracted ${extractedCount} field${extractedCount > 1 ? 's' : ''} from your message`,
          timestamp: Date.now(),
        }])
      }
    } catch (error) {
      console.error('Error processing message:', error)
      setLocalMessages(prev => [...prev, {
        role: 'assistant',
        content: "I had trouble processing that. Could you rephrase or provide more details?",
        timestamp: Date.now(),
      }])
    }

    setProcessing(false)
  }

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSendMessage()
    }
  }

  return (
    <aside className="w-[340px] bg-white border-l border-border flex flex-col h-full">
      {/* Header */}
      <div className="px-4 py-3 border-b border-border flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-action-blue/10 flex items-center justify-center">
            <Sparkles className="w-4 h-4 text-action-blue" />
          </div>
          <div>
            <h2 className="font-heading font-semibold text-text-high text-sm">AI Assistant</h2>
            <p className="text-xs text-text-medium">Extraction Agent</p>
          </div>
        </div>

        <button
          onClick={onClose}
          className="p-1.5 text-text-medium hover:text-text-high hover:bg-gray-100 rounded-lg transition-colors"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Agent status */}
      <div className="px-4 py-2 border-b border-border bg-canvas-alt">
        <div className="flex items-center gap-2">
          <AgentPill type="extractor" active={isProcessing} />
          {isProcessing && (
            <span className="text-xs text-text-medium">Processing...</span>
          )}
        </div>
      </div>

      {/* Chat messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {localMessages.map((msg, index) => (
          msg.role === 'system' ? (
            <motion.div
              key={index}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="flex justify-center"
            >
              <span className="text-xs text-action-blue bg-action-blue/10 px-3 py-1 rounded-full">
                {msg.content}
              </span>
            </motion.div>
          ) : (
            <ChatMessage key={index} message={msg} />
          )
        ))}

        {isProcessing && <TypingIndicator />}

        <div ref={chatEndRef} />
      </div>

      {/* Quick prompts */}
      <div className="px-4 py-2 border-t border-border">
        <div className="flex flex-wrap gap-1.5">
          {[
            'Fill client info',
            'Add project details',
            'Set timeline',
          ].map((prompt) => (
            <button
              key={prompt}
              onClick={() => setMessage(prompt)}
              className="px-2.5 py-1 text-xs bg-gray-100 text-text-medium hover:bg-gray-200 rounded-lg transition-colors"
            >
              {prompt}
            </button>
          ))}
        </div>
      </div>

      {/* Input */}
      <div className="p-4 border-t border-border">
        <div className="flex items-center gap-2">
          <input
            type="text"
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Tell me about your document..."
            className="flex-1 px-3 py-2 border-2 border-border rounded-xl text-sm focus:border-action-blue transition-colors"
            disabled={isProcessing}
          />
          <button
            onClick={handleSendMessage}
            disabled={!message.trim() || isProcessing}
            className={`
              p-2 rounded-xl transition-all
              ${message.trim() && !isProcessing
                ? 'bg-action-blue text-white hover:bg-action-blue-hover'
                : 'bg-gray-100 text-text-light cursor-not-allowed'
              }
            `}
          >
            <Send className="w-4 h-4" />
          </button>
        </div>
      </div>
    </aside>
  )
}

export default AgentSidebar
