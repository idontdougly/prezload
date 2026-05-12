import { useState, useRef, useEffect } from 'react'
import { motion } from 'framer-motion'
import { Send, Sparkles, ChevronUp } from 'lucide-react'

export function InputBar({
  value,
  onChange,
  onSubmit,
  onFocus,
  placeholder = "Describe your document or select a template...",
  showSuggestions = false,
  selectedTemplate,
  aiCreateEnabled,
  disabled = false,
  className = '',
}) {
  const [isFocused, setIsFocused] = useState(false)
  const inputRef = useRef(null)

  const handleSubmit = (e) => {
    e.preventDefault()
    if ((value.trim() || selectedTemplate) && !disabled) {
      onSubmit?.()
    }
  }

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      handleSubmit(e)
    }
  }

  const canSubmit = (value.trim() || selectedTemplate) && !disabled

  return (
    <motion.form
      onSubmit={handleSubmit}
      className={`w-full max-w-[640px] ${className}`}
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: 0.2 }}
    >
      <div
        className={`
          relative flex items-center gap-2 bg-white rounded-2xl px-4 py-3
          border-2 transition-all duration-200 shadow-input
          ${isFocused ? 'border-action-blue shadow-200' : 'border-border'}
        `}
      >
        {/* Selection indicator */}
        {(selectedTemplate || aiCreateEnabled) && (
          <div className={`
            flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-medium
            ${aiCreateEnabled ? 'bg-action-blue/10 text-action-blue' : 'bg-gray-100 text-text-medium'}
          `}>
            {aiCreateEnabled ? (
              <>
                <Sparkles className="w-3 h-3" />
                <span>AI Create</span>
              </>
            ) : (
              <span>{selectedTemplate.name}</span>
            )}
          </div>
        )}

        {/* Input */}
        <input
          ref={inputRef}
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onFocus={() => {
            setIsFocused(true)
            onFocus?.()
          }}
          onBlur={() => setIsFocused(false)}
          onKeyDown={handleKeyDown}
          placeholder={selectedTemplate ? `Describe your ${selectedTemplate.name.toLowerCase()}...` : placeholder}
          className="flex-1 text-text-high placeholder:text-text-light font-body bg-transparent"
          disabled={disabled}
        />

        {/* Expand button (when not showing suggestions) */}
        {!showSuggestions && (
          <button
            type="button"
            onClick={onFocus}
            className="p-2 text-text-medium hover:text-text-high transition-colors"
          >
            <ChevronUp className="w-5 h-5" />
          </button>
        )}

        {/* Submit button */}
        <button
          type="submit"
          disabled={!canSubmit}
          className={`
            p-2 rounded-xl transition-all duration-200
            ${canSubmit
              ? 'bg-action-blue text-white hover:bg-action-blue-hover'
              : 'bg-gray-100 text-text-light cursor-not-allowed'
            }
          `}
        >
          <Send className="w-5 h-5" />
        </button>
      </div>

      {/* Helper text */}
      <motion.p
        className="text-xs text-text-light text-center mt-3"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.4 }}
      >
        Press Enter to submit • Click the arrow to see templates
      </motion.p>
    </motion.form>
  )
}

export default InputBar
