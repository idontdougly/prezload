import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { X, ChevronDown } from 'lucide-react'

const componentCategories = [
  {
    name: 'Layout',
    components: [
      { id: 'AppSidebar', label: 'AppSidebar', description: 'Collapsible sidebar with navigation, logo, and profile' },
      { id: 'TopBar', label: 'TopBar', description: 'Fixed header bar with title and action slots' },
      { id: 'AppLayout', label: 'AppLayout', description: 'Responsive wrapper composing sidebar + topbar + content' },
    ],
  },
  {
    name: 'Content',
    components: [
      { id: 'ContentGrid', label: 'ContentGrid', description: 'Template browsing with carousel and grid display' },
      { id: 'TemplateCard', label: 'TemplateCard', description: 'Individual template preview card' },
    ],
  },
  {
    name: 'Panels',
    components: [
      { id: 'TemplateDrawer', label: 'TemplateDrawer', description: 'Right-side detail preview with slide carousel' },
    ],
  },
  {
    name: 'Input',
    components: [
      { id: 'ChatCard', label: 'ChatCard', description: 'User input and AI chat conversation interface' },
    ],
  },
]

export function InspectorChevron({ onClick }) {
  return (
    <button
      onClick={onClick}
      className="p-1 rounded-md text-text-light hover:text-text-high hover:bg-black/5 transition-colors"
      title="Component Inspector"
    >
      <ChevronDown className="w-4 h-4" />
    </button>
  )
}

export function ComponentInspector({ isOpen, onClose, visibleComponents = [] }) {
  const [selectedComponent, setSelectedComponent] = useState(null)
  const visibleSet = new Set(visibleComponents)

  // Add/remove highlight outline on selected component
  useEffect(() => {
    document.querySelectorAll('[data-inspector-highlight]').forEach(el => {
      el.removeAttribute('data-inspector-highlight')
      el.style.outline = ''
      el.style.outlineOffset = ''
    })

    if (selectedComponent) {
      const el = document.querySelector(`[data-component="${selectedComponent}"]`)
      if (el) {
        el.setAttribute('data-inspector-highlight', 'true')
        el.style.outline = '2px solid #3B82F6'
        el.style.outlineOffset = '2px'
      }
    }

    return () => {
      document.querySelectorAll('[data-inspector-highlight]').forEach(el => {
        el.removeAttribute('data-inspector-highlight')
        el.style.outline = ''
        el.style.outlineOffset = ''
      })
    }
  }, [selectedComponent])

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          className="fixed inset-0 z-[60] flex items-center justify-center"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
        >
          {/* Backdrop */}
          <div
            className="absolute inset-0 bg-black/40 backdrop-blur-sm"
            onClick={onClose}
          />

          {/* Modal */}
          <motion.div
            className="relative bg-white rounded-2xl shadow-xl border border-border overflow-hidden"
            style={{ width: 520, maxHeight: '80vh' }}
            initial={{ scale: 0.95, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.95, opacity: 0 }}
            transition={{ duration: 0.2 }}
          >
            {/* Header */}
            <div className="flex items-center justify-between px-6 py-4 border-b border-border">
              <h2 className="font-heading font-semibold text-text-high" style={{ fontSize: '16px' }}>
                Component Inspector
              </h2>
              <button
                onClick={onClose}
                className="p-1.5 rounded-lg text-text-light hover:text-text-high hover:bg-black/5 transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Body */}
            <div className="px-6 py-4 overflow-y-auto" style={{ maxHeight: 'calc(80vh - 64px)' }}>
              {componentCategories.map((category) => {
                const categoryHasVisible = category.components.some(c => visibleSet.has(c.id))

                return (
                  <div key={category.name} className="mb-5 last:mb-0">
                    <h3 className="text-xs font-semibold text-text-light uppercase tracking-wider mb-2">
                      {category.name}
                    </h3>
                    <div className="flex flex-col gap-1">
                      {category.components.map((comp) => {
                        const isSelected = selectedComponent === comp.id
                        const isVisible = visibleSet.has(comp.id)

                        return (
                          <label
                            key={comp.id}
                            className={`flex items-start gap-3 px-3 py-2.5 rounded-lg transition-colors ${
                              !isVisible
                                ? 'opacity-40 cursor-default'
                                : isSelected
                                  ? 'bg-blue-50 border border-blue-200 cursor-pointer'
                                  : 'hover:bg-gray-50 border border-transparent cursor-pointer'
                            }`}
                          >
                            <input
                              type="radio"
                              name="inspector-component"
                              checked={isSelected}
                              disabled={!isVisible}
                              onChange={() => setSelectedComponent(isSelected ? null : comp.id)}
                              className="mt-0.5 accent-blue-500"
                            />
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center gap-2">
                                <span className="text-sm font-medium text-text-high font-mono">
                                  {comp.label}
                                </span>
                                {isVisible && (
                                  <span className="text-[10px] font-medium uppercase tracking-wider px-1.5 py-0.5 rounded-full bg-emerald-50 text-emerald-600 border border-emerald-200">
                                    Active
                                  </span>
                                )}
                              </div>
                              <p className="text-xs text-text-medium mt-0.5">
                                {comp.description}
                              </p>
                            </div>
                          </label>
                        )
                      })}
                    </div>
                  </div>
                )
              })}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
