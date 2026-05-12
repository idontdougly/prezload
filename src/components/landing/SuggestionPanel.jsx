import { motion, AnimatePresence } from 'framer-motion'
import { Sparkles } from 'lucide-react'
import { CheckIcon } from '../icons/CheckIcon'
import { templates } from '../../utils/documentTemplates'
import { CardMorphGuy } from './CardMorphGuy'
import { getTemplateAppearance } from '../../utils/morphShapes'

export function SuggestionPanel({
  isOpen,
  onClose,
  selectedTemplate,
  onSelectTemplate,
  aiCreateEnabled,
  onToggleAiCreate,
  inputValue,
}) {
  const hasInput = inputValue && inputValue.trim().length > 0

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            className="fixed inset-0 bg-black/20 backdrop-blur-sm z-40"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
          />

          {/* Panel */}
          <motion.div
            className="fixed bottom-24 left-1/2 -translate-x-1/2 w-full max-w-2xl bg-white rounded-2xl shadow-300 z-50 overflow-hidden"
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.95 }}
            transition={{ duration: 0.3, ease: 'easeOut' }}
          >
            {/* AI Create Option */}
            <div className="p-4 border-b border-border">
              <button
                onClick={onToggleAiCreate}
                className={`
                  w-full flex items-center gap-4 p-4 rounded-xl transition-all duration-200
                  ${aiCreateEnabled
                    ? 'bg-action-blue/10 border-2 border-action-blue'
                    : 'bg-canvas-alt border-2 border-transparent hover:border-border'
                  }
                `}
              >
                <div className={`
                  w-12 h-12 rounded-full flex items-center justify-center
                  ${aiCreateEnabled ? 'bg-action-blue text-white' : 'bg-gray-100 text-text-medium'}
                `}>
                  <Sparkles className="w-6 h-6" />
                </div>
                <div className="flex-1 text-left">
                  <h3 className="font-heading font-semibold text-text-high">Create with AI</h3>
                  <p className="text-sm text-text-medium">
                    Describe your document and AI will generate the structure
                  </p>
                </div>
                <div className={`
                  w-6 h-6 rounded-full border-2 flex items-center justify-center transition-colors
                  ${aiCreateEnabled
                    ? 'bg-action-blue border-action-blue text-white'
                    : 'border-border'
                  }
                `}>
                  {aiCreateEnabled && <CheckIcon className="w-4 h-4" />}
                </div>
              </button>
              {hasInput && aiCreateEnabled && (
                <motion.p
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  className="mt-2 text-xs text-action-blue pl-4"
                >
                  AI will create a document based on: "{inputValue.slice(0, 50)}{inputValue.length > 50 ? '...' : ''}"
                </motion.p>
              )}
            </div>

            {/* Template Options */}
            <div className="p-4">
              <h4 className="text-xs font-semibold text-text-medium uppercase tracking-wider mb-3">
                Or choose a template
              </h4>
              <div className="grid grid-cols-2 gap-3">
                {templates.map((template) => {
                  const { color, shapeIndex } = getTemplateAppearance(template)
                  return (
                  <button
                    key={template.id}
                    onClick={() => onSelectTemplate(template)}
                    className={`
                      flex items-center gap-3 p-3 rounded-xl transition-all duration-200 text-left
                      ${selectedTemplate?.id === template.id
                        ? 'bg-action-blue/10 border-2 border-action-blue'
                        : 'bg-canvas-alt border-2 border-transparent hover:border-border'
                      }
                    `}
                  >
                    <div style={{ width: 40, height: 40, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                      <CardMorphGuy color={color} shapeIndex={shapeIndex} size={32} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <h3 className="font-medium text-text-high text-sm truncate">
                        {template.name}
                      </h3>
                      <p className="text-xs text-text-medium truncate">
                        {template.description}
                      </p>
                    </div>
                    {selectedTemplate?.id === template.id && (
                      <div className="w-5 h-5 rounded-full bg-action-blue text-white flex items-center justify-center flex-shrink-0">
                        <CheckIcon className="w-3 h-3" />
                      </div>
                    )}
                  </button>
                  )})
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  )
}

export default SuggestionPanel
