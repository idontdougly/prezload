import { useState, useEffect, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Send, ArrowLeft, Settings, Key } from 'lucide-react'
import { ChatMessage, TypingIndicator, SystemMessage } from '../shared/ChatMessage'
import { LoadingBar } from '../shared/ProgressBar'
import { ProcessingIndicator } from '../shared/AgentPills'
import { useDocument, STAGES } from '../../contexts/DocumentContext'
import {
  initGemini,
  isInitialized,
  generateInitialResponse,
  generateDocumentStructure,
  processMessage
} from '../../services/gemini'

export function BuildMode() {
  const [message, setMessage] = useState('')
  const [showApiKeyModal, setShowApiKeyModal] = useState(false)
  const [tempApiKey, setTempApiKey] = useState('')
  const [isGenerating, setIsGenerating] = useState(false)
  const [structureReady, setStructureReady] = useState(false)
  const chatEndRef = useRef(null)
  const inputRef = useRef(null)

  const {
    inputValue,
    selectedTemplate,
    aiCreateEnabled,
    chatMessages,
    addChatMessage,
    setDocumentStructure,
    apiKey,
    setApiKey,
    isProcessing,
    setProcessing,
    setStage,
    setInput,
  } = useDocument()

  // Scroll to bottom on new messages
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [chatMessages])

  // Initialize and start conversation
  useEffect(() => {
    const initializeChat = async () => {
      // Check if API key is available
      if (!apiKey) {
        setShowApiKeyModal(true)
        return
      }

      // Initialize Gemini if not already
      if (!isInitialized()) {
        try {
          initGemini(apiKey)
        } catch (error) {
          console.error('Failed to initialize Gemini:', error)
          setShowApiKeyModal(true)
          return
        }
      }

      // Add user's initial message
      if (inputValue.trim()) {
        addChatMessage({
          role: 'user',
          content: inputValue,
          timestamp: Date.now(),
        })
      }

      // Generate AI response
      setProcessing(true)
      try {
        const templateName = selectedTemplate?.name || (aiCreateEnabled ? 'custom document' : 'document')
        const response = await generateInitialResponse(inputValue || 'Help me create a document', templateName)

        addChatMessage({
          role: 'assistant',
          content: response,
          timestamp: Date.now(),
        })
      } catch (error) {
        console.error('Error generating response:', error)
        addChatMessage({
          role: 'assistant',
          content: "I'm ready to help you create your document. What would you like to include?",
          timestamp: Date.now(),
        })
      }
      setProcessing(false)
    }

    if (chatMessages.length === 0) {
      initializeChat()
    }
  }, [apiKey])

  const handleSaveApiKey = () => {
    if (tempApiKey.trim()) {
      setApiKey(tempApiKey.trim())
      setShowApiKeyModal(false)
      setTempApiKey('')
    }
  }

  const handleSendMessage = async () => {
    if (!message.trim() || isProcessing) return

    const userMessage = message.trim()
    setMessage('')

    // Add user message
    addChatMessage({
      role: 'user',
      content: userMessage,
      timestamp: Date.now(),
    })

    setProcessing(true)

    try {
      // If we have a template, use it; otherwise generate structure
      if (selectedTemplate) {
        // Process message with template
        const result = await processMessage(
          userMessage,
          selectedTemplate.name,
          selectedTemplate,
          {},
          chatMessages
        )

        addChatMessage({
          role: 'assistant',
          content: result.response,
          timestamp: Date.now(),
        })

        // Check if user wants to proceed
        if (userMessage.toLowerCase().includes('proceed') ||
            userMessage.toLowerCase().includes('continue') ||
            userMessage.toLowerCase().includes('start') ||
            userMessage.toLowerCase().includes('let\'s go') ||
            userMessage.toLowerCase().includes('ready')) {
          setDocumentStructure(selectedTemplate)
          setStructureReady(true)
        }
      } else if (aiCreateEnabled) {
        // Generate custom structure
        addChatMessage({
          role: 'assistant',
          content: "I'll create a custom document structure based on your description. Give me a moment...",
          timestamp: Date.now(),
        })

        setIsGenerating(true)

        const fullDescription = chatMessages
          .filter(m => m.role === 'user')
          .map(m => m.content)
          .join(' ') + ' ' + userMessage

        const structure = await generateDocumentStructure(fullDescription)
        setDocumentStructure(structure)
        setIsGenerating(false)

        addChatMessage({
          role: 'assistant',
          content: `I've created a "${structure.name}" document with ${structure.sections.length} sections. Ready to proceed to the editor?`,
          timestamp: Date.now(),
        })

        setStructureReady(true)
      }
    } catch (error) {
      console.error('Error processing message:', error)
      addChatMessage({
        role: 'assistant',
        content: "I encountered an issue. Let's continue - tell me more about your document.",
        timestamp: Date.now(),
      })
    }

    setProcessing(false)
  }

  const handleProceedToEditor = () => {
    setStage(STAGES.EDITOR)
  }

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSendMessage()
    }
  }

  return (
    <motion.div
      className="fixed inset-0 bg-canvas-alt z-50 flex flex-col"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.4 }}
    >
      {/* Header */}
      <header className="bg-white border-b border-border px-6 py-4">
        <div className="max-w-3xl mx-auto flex items-center justify-between">
          <button
            onClick={() => setStage(STAGES.LANDING)}
            className="flex items-center gap-2 text-text-medium hover:text-text-high transition-colors"
          >
            <ArrowLeft className="w-5 h-5" />
            <span className="font-medium">Back</span>
          </button>

          <h1 className="font-heading font-semibold text-text-high">
            {selectedTemplate ? selectedTemplate.name : 'Create Document'}
          </h1>

          <button
            onClick={() => setShowApiKeyModal(true)}
            className="p-2 text-text-medium hover:text-text-high transition-colors"
          >
            <Settings className="w-5 h-5" />
          </button>
        </div>
      </header>

      {/* Chat area */}
      <div className="flex-1 overflow-y-auto px-4 py-6">
        <div className="max-w-3xl mx-auto space-y-4">
          {/* System message */}
          <SystemMessage content={
            selectedTemplate
              ? `Creating ${selectedTemplate.name}`
              : 'AI will generate a custom document structure'
          } />

          {/* Messages */}
          {chatMessages.map((msg, index) => (
            <ChatMessage key={index} message={msg} />
          ))}

          {/* Typing indicator */}
          {isProcessing && <TypingIndicator />}

          {/* Generation indicator */}
          {isGenerating && (
            <div className="flex justify-center py-4">
              <div className="text-center">
                <ProcessingIndicator label="Generating structure" />
                <LoadingBar className="w-48 mt-3" />
              </div>
            </div>
          )}

          {/* Proceed button */}
          <AnimatePresence>
            {structureReady && !isProcessing && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="flex justify-center pt-4"
              >
                <button
                  onClick={handleProceedToEditor}
                  className="px-6 py-3 bg-action-blue text-white font-semibold rounded-xl hover:bg-action-blue-hover transition-colors shadow-200"
                >
                  Continue to Editor →
                </button>
              </motion.div>
            )}
          </AnimatePresence>

          <div ref={chatEndRef} />
        </div>
      </div>

      {/* Input area */}
      <div className="bg-white border-t border-border px-4 py-4">
        <div className="max-w-3xl mx-auto">
          <div className="flex items-center gap-3">
            <input
              ref={inputRef}
              type="text"
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Describe your document requirements..."
              className="flex-1 px-4 py-3 border-2 border-border rounded-xl focus:border-action-blue transition-colors"
              disabled={isProcessing || isGenerating}
            />
            <button
              onClick={handleSendMessage}
              disabled={!message.trim() || isProcessing || isGenerating}
              className={`
                p-3 rounded-xl transition-all
                ${message.trim() && !isProcessing
                  ? 'bg-action-blue text-white hover:bg-action-blue-hover'
                  : 'bg-gray-100 text-text-light cursor-not-allowed'
                }
              `}
            >
              <Send className="w-5 h-5" />
            </button>
          </div>
        </div>
      </div>

      {/* API Key Modal */}
      <AnimatePresence>
        {showApiKeyModal && (
          <motion.div
            className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-[60] p-4"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <motion.div
              className="bg-white rounded-2xl p-6 w-full max-w-md shadow-300"
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
            >
              <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 rounded-xl bg-action-blue/10 flex items-center justify-center">
                  <Key className="w-5 h-5 text-action-blue" />
                </div>
                <h2 className="font-heading font-semibold text-lg text-text-high">
                  Claude API Key
                </h2>
              </div>

              <p className="text-sm text-text-medium mb-4">
                Enter your Anthropic Claude API key to enable AI features. You can get one from{' '}
                <a
                  href="https://console.anthropic.com/settings/keys"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-action-blue hover:underline"
                >
                  Anthropic Console
                </a>
              </p>

              <input
                type="password"
                value={tempApiKey}
                onChange={(e) => setTempApiKey(e.target.value)}
                placeholder="Enter your API key..."
                className="w-full px-4 py-3 border-2 border-border rounded-xl focus:border-action-blue transition-colors mb-4"
                onKeyDown={(e) => e.key === 'Enter' && handleSaveApiKey()}
              />

              <div className="flex gap-3">
                <button
                  onClick={() => setShowApiKeyModal(false)}
                  className="flex-1 px-4 py-2.5 border-2 border-border rounded-xl text-text-medium hover:bg-gray-50 transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={handleSaveApiKey}
                  disabled={!tempApiKey.trim()}
                  className={`
                    flex-1 px-4 py-2.5 rounded-xl font-medium transition-colors
                    ${tempApiKey.trim()
                      ? 'bg-action-blue text-white hover:bg-action-blue-hover'
                      : 'bg-gray-100 text-text-light cursor-not-allowed'
                    }
                  `}
                >
                  Save Key
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  )
}

export default BuildMode
