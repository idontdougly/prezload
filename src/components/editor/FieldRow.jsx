import { useState } from 'react'
import { motion } from 'framer-motion'
import { Sparkles } from 'lucide-react'
import { CheckIcon } from '../icons/CheckIcon'

export function FieldRow({
  field,
  value,
  isInferred,
  onChange,
  onBlur,
}) {
  const [isFocused, setIsFocused] = useState(false)
  const hasValue = value && value.trim() !== ''
  const isTextarea = field.type === 'textarea'

  const handleFocus = () => setIsFocused(true)
  const handleBlur = () => {
    setIsFocused(false)
    onBlur?.()
  }

  const InputComponent = isTextarea ? 'textarea' : 'input'

  return (
    <div className="group">
      {/* Label row */}
      <div className="flex items-center justify-between mb-1.5">
        <label
          htmlFor={field.id}
          className="text-sm font-medium text-text-high flex items-center gap-1.5"
        >
          {field.label}
          {field.required && (
            <span className="text-action-blue">*</span>
          )}
        </label>

        {/* Inferred indicator */}
        {isInferred && hasValue && (
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="inferred-badge flex items-center gap-1 px-2 py-0.5 bg-action-blue/10 text-action-blue rounded-full text-xs font-medium"
          >
            <Sparkles className="w-3 h-3" />
            <span>Inferred</span>
          </motion.div>
        )}
      </div>

      {/* Input */}
      <div className="relative">
        <InputComponent
          id={field.id}
          type={field.type === 'email' ? 'email' : 'text'}
          value={value || ''}
          onChange={(e) => onChange(e.target.value)}
          onFocus={handleFocus}
          onBlur={handleBlur}
          placeholder={`Enter ${field.label.toLowerCase()}...`}
          className={`
            w-full px-4 py-2.5 rounded-lg border-2 transition-all duration-200 font-body
            ${isTextarea ? 'min-h-[100px] resize-y' : ''}
            ${isFocused
              ? 'border-action-blue bg-white shadow-input'
              : hasValue
                ? 'border-border bg-white'
                : 'border-border bg-canvas-alt'
            }
            ${isInferred && hasValue && !isFocused ? 'border-action-blue/30' : ''}
          `}
          rows={isTextarea ? 3 : undefined}
        />

        {/* Filled indicator */}
        {hasValue && !isFocused && (
          <div className="absolute right-3 top-1/2 -translate-y-1/2">
            <CheckIcon className={`w-4 h-4 ${isInferred ? 'text-action-blue' : 'text-success'}`} />
          </div>
        )}
      </div>

      {/* Helper text for required fields */}
      {field.required && !hasValue && !isFocused && (
        <p className="mt-1 text-xs text-text-light">Required field</p>
      )}
    </div>
  )
}

export default FieldRow
