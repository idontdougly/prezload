import { useState, useMemo } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  Sparkles,
  PenTool,
  RefreshCw,
  FolderOpen,
  User,
  ChevronDown,
  Link2,
  FileText,
  Wand2
} from 'lucide-react'
import { ArrowUpIcon } from '../icons/ArrowUpIcon'
import { ChevronRightIcon, ChevronLeftIcon } from '../icons/ChevronIcons'
import { TemplateCard } from './TemplateCard'
import { templates, searchTemplates } from '../../utils/documentTemplates'
import { useDocument, STAGES } from '../../contexts/DocumentContext'

const sidebarItems = [
  { id: 'create', label: 'Create', icon: Sparkles, active: true },
  { id: 'draft', label: 'Draft', icon: PenTool },
  { id: 'convert', label: 'Convert', icon: RefreshCw },
  { id: 'browse', label: 'Browse assets', icon: FolderOpen },
]

// Extended template list for the grid
const allTemplates = [
  ...templates,
  { id: 'invoice', name: 'Invoice', description: 'Professional billing document', icon: 'circle' },
  { id: 'contract', name: 'Contract', description: 'Legal agreement template', icon: 'document' },
  { id: 'report', name: 'Report', description: 'Detailed analysis document', icon: 'bar-chart' },
  { id: 'presentation', name: 'Presentation', description: 'Slide deck outline', icon: 'stack' },
  { id: 'budget', name: 'Budget Plan', description: 'Financial planning document', icon: 'folder' },
  { id: 'roadmap', name: 'Roadmap', description: 'Project timeline overview', icon: 'diamond' },
  { id: 'case-study', name: 'Case Study', description: 'Success story template', icon: 'circle' },
  { id: 'sow', name: 'Statement of Work', description: 'Project scope definition', icon: 'clipboard' },
]

export function LandingPage() {
  const [inputValue, setInputValue] = useState('')
  const [activeSection, setActiveSection] = useState('create')
  const [selectedOption, setSelectedOption] = useState('ai-build') // 'ai-build' or template id
  const [isSearchFocused, setIsSearchFocused] = useState(false)
  const [mostRelevantPage, setMostRelevantPage] = useState(0)
  const [variant, setVariant] = useState(1)

  const CARDS_PER_PAGE = 3
  const totalPages = Math.ceil(templates.length / CARDS_PER_PAGE)
  const mostRelevantCards = templates.slice(mostRelevantPage * CARDS_PER_PAGE, (mostRelevantPage + 1) * CARDS_PER_PAGE)
  const { setInput, setTemplate, setAiCreate, setStage } = useDocument()

  // Search results based on input
  const searchResults = useMemo(() => {
    return searchTemplates(inputValue)
  }, [inputValue])

  const showOverlay = isSearchFocused && inputValue.trim().length > 0

  const handleTemplateClick = (template) => {
    setTemplate(template)
    setAiCreate(false)
    setStage(STAGES.EDITOR)  // Go directly to Workspace
  }

  const handleSearchResultSelect = (template) => {
    setSelectedOption(template.id)
  }

  const handleSubmit = () => {
    if (!inputValue.trim()) return

    setInput(inputValue)

    if (selectedOption === 'ai-build') {
      // AI builds from scratch - go directly to workspace
      // Workspace will generate questions based on the input
      setTemplate(null)
      setAiCreate(true)
      setStage(STAGES.EDITOR)
    } else {
      // Find the selected template
      const template = templates.find(t => t.id === selectedOption)
      if (template) {
        setTemplate(template)
        // Both agentic and standard go directly to editor
        // Agentic templates will have guided questions in the sidebar chat
        setAiCreate(template.flowType === 'agentic')
        setStage(STAGES.EDITOR)
      }
    }
    setIsSearchFocused(false)
  }

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && inputValue.trim()) {
      handleSubmit()
    }
    if (e.key === 'Escape') {
      setIsSearchFocused(false)
    }
  }

  const handleInputFocus = () => {
    setIsSearchFocused(true)
  }

  const handleOverlayClick = () => {
    setIsSearchFocused(false)
  }

  return (
    <div className="h-screen overflow-hidden bg-canvas-alt">
      {/* Sidebar - matching Workspace style */}
      <aside
        className="w-[240px] bg-sidebar-dark flex flex-col fixed top-2 left-2 bottom-2 z-50"
        style={{ borderRadius: '12px', padding: '24px' }}
      >
        {/* Logo */}
        <div className="mb-8">
          <button className="flex items-center gap-2 text-white hover:bg-white/5 rounded-lg px-2 py-1 transition-colors">
            <div className="w-6 h-6 rounded bg-white/10 flex items-center justify-center">
              <FileText className="w-4 h-4 text-white" />
            </div>
            <span className="font-heading font-bold text-lg">docflow</span>
            <ChevronDown className="w-4 h-4 ml-auto opacity-60" />
          </button>
        </div>

        {/* Navigation */}
        <nav className="flex-1">
          {sidebarItems.map((item) => {
            const Icon = item.icon
            const isActive = activeSection === item.id

            return (
              <button
                key={item.id}
                onClick={() => setActiveSection(item.id)}
                className={`
                  w-full flex items-center gap-3 px-3 py-3 rounded-lg text-left transition-all mb-1
                  ${isActive
                    ? 'bg-white/10 text-white'
                    : 'text-white/70 hover:text-white hover:bg-white/5'
                  }
                `}
              >
                <Icon className="w-5 h-5" />
                <span className="font-medium text-sm">{item.label}</span>
              </button>
            )
          })}
        </nav>

        {/* Bottom */}
        <div className="pt-3 border-t border-white/10">
          {/* Variant switcher */}
          <div className="flex items-center gap-2 px-3 pb-2">
            {[1, 2, 3].map((v) => (
              <button
                key={v}
                onClick={() => setVariant(v)}
                style={{
                  width: 24,
                  height: 24,
                  borderRadius: '50%',
                  background: variant === v ? 'white' : 'rgba(255,255,255,0.15)',
                  border: 'none',
                  color: variant === v ? '#000' : 'rgba(255,255,255,0.5)',
                  fontSize: 11,
                  fontWeight: 700,
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  transition: 'background 0.15s ease, color 0.15s ease',
                }}
              >
                {v}
              </button>
            ))}
          </div>
          <button onClick={() => setStage(STAGES.OUTLINE)} className="w-full flex items-center gap-3 px-3 py-3 rounded-lg text-white/70 hover:text-white hover:bg-white/5 transition-colors">
            <User className="w-5 h-5" />
            <span className="font-medium text-sm">Profile & Settings</span>
          </button>
        </div>
      </aside>

      {/* Blur Overlay */}
      <AnimatePresence>
        {showOverlay && (
          <motion.div
            className="fixed inset-0 bg-black/20 backdrop-blur-sm z-30 ml-[256px]"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={handleOverlayClick}
          />
        )}
      </AnimatePresence>

      {/* Main Content */}
      <main className={`h-full overflow-y-auto overflow-x-hidden pb-32 ml-[256px] transition-all ${showOverlay ? 'pointer-events-none' : ''}`}>
        <div className="p-8">
          {/* Header */}
          <motion.h1
            className="font-heading font-semibold text-xl text-text-high mb-8"
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
          >
            Create a presentation
          </motion.h1>

          {/* Most Relevant Section */}
          <section className="mb-8">
            <div className="flex items-center justify-between mb-4">
              <button className="flex items-center gap-2 text-text-high font-medium hover:text-action-blue transition-colors">
                <span>Most relevant</span>
                <ChevronDown className="w-4 h-4" />
              </button>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setMostRelevantPage(p => Math.max(0, p - 1))}
                  disabled={mostRelevantPage === 0}
                  className="p-2 rounded-lg border border-border text-text-light hover:text-text-high hover:border-text-medium transition-colors disabled:opacity-30 disabled:cursor-not-allowed"
                >
                  <ChevronLeftIcon className="w-4 h-4" />
                </button>
                <button
                  onClick={() => setMostRelevantPage(p => Math.min(totalPages - 1, p + 1))}
                  disabled={mostRelevantPage === totalPages - 1}
                  className="p-2 rounded-lg border border-border bg-sidebar-dark text-white hover:bg-sidebar-hover transition-colors disabled:opacity-30 disabled:cursor-not-allowed"
                >
                  <ChevronRightIcon className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-4">
              {mostRelevantCards.map((template, index) => (
                <TemplateCard
                  key={template.id}
                  template={template}
                  index={index}
                  onClick={() => handleTemplateClick(template)}
                  variant={variant}
                />
              ))}
            </div>
          </section>

          {/* All Presentations Section */}
          <section>
            <div className="flex items-center justify-between mb-4">
              <button className="flex items-center gap-2 text-text-high font-medium hover:text-action-blue transition-colors">
                <span>All presentations</span>
                <ChevronDown className="w-4 h-4" />
              </button>
              <button className="flex items-center gap-2 text-text-medium text-sm hover:text-text-high transition-colors">
                <span>Sort by</span>
                <span className="font-medium text-text-high">Name</span>
                <ChevronDown className="w-4 h-4" />
              </button>
            </div>

            {/* Template Grid - 3 columns */}
            <div className="grid grid-cols-3 gap-4">
              {allTemplates.map((template, index) => (
                <TemplateCard
                  key={template.id}
                  template={template}
                  index={index}
                  onClick={() => handleTemplateClick(template)}
                  variant={variant}
                />
              ))}
            </div>
          </section>
        </div>
      </main>

      {/* Floating Input Bar with Search Results */}
      <motion.div
        className="fixed bottom-8 left-[256px] right-0 flex justify-start px-8 z-40"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
      >
        <div className="w-full max-w-[500px] flex flex-col">
          {/* Search Results */}
          <AnimatePresence>
            {showOverlay && (
              <motion.div
                className="bg-white rounded-2xl shadow-300 border border-border mb-3 overflow-hidden"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 10 }}
              >
                <div className="p-2 max-h-[300px] overflow-y-auto">
                  {/* AI Build Option - Always First and Default Selected */}
                  <label
                    className={`flex items-center gap-3 p-3 rounded-xl cursor-pointer transition-colors ${
                      selectedOption === 'ai-build' ? 'bg-action-blue/10' : 'hover:bg-gray-50'
                    }`}
                  >
                    <input
                      type="radio"
                      name="template-option"
                      checked={selectedOption === 'ai-build'}
                      onChange={() => setSelectedOption('ai-build')}
                      className="w-4 h-4 text-action-blue accent-action-blue"
                    />
                    <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-purple-500 to-blue-500 flex items-center justify-center flex-shrink-0">
                      <Wand2 className="w-5 h-5 text-white" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="font-medium text-text-high text-sm">Build from scratch using AI</div>
                      <div className="text-xs text-text-medium truncate">AI will analyze and create a custom document structure</div>
                    </div>
                  </label>

                  {/* Divider if there are search results */}
                  {searchResults.length > 0 && (
                    <div className="border-t border-border my-2 mx-3" />
                  )}

                  {/* Template Search Results */}
                  {searchResults.map((template) => (
                    <label
                      key={template.id}
                      className={`flex items-center gap-3 p-3 rounded-xl cursor-pointer transition-colors ${
                        selectedOption === template.id ? 'bg-action-blue/10' : 'hover:bg-gray-50'
                      }`}
                    >
                      <input
                        type="radio"
                        name="template-option"
                        checked={selectedOption === template.id}
                        onChange={() => handleSearchResultSelect(template)}
                        className="w-4 h-4 text-action-blue accent-action-blue"
                      />
                      <div className="w-10 h-10 rounded-lg bg-gray-100 flex items-center justify-center flex-shrink-0">
                        <FileText className="w-5 h-5 text-text-medium" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="font-medium text-text-high text-sm">{template.name}</div>
                        <div className="text-xs text-text-medium truncate">{template.description}</div>
                      </div>
                      {template.flowType === 'agentic' && (
                        <span className="text-xs bg-purple-100 text-purple-700 px-2 py-0.5 rounded-full flex-shrink-0">
                          Guided
                        </span>
                      )}
                    </label>
                  ))}

                  {/* No results message */}
                  {searchResults.length === 0 && inputValue.trim() && (
                    <div className="px-3 py-2 text-sm text-text-medium">
                      No matching templates found. AI will create a custom structure.
                    </div>
                  )}
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Input Bar */}
          <div style={{
            background: 'white',
            borderRadius: '16px',
            padding: '16px',
            boxShadow: '0px 0px 0px 1px rgba(41, 48, 56, 0.06), 0px 5px 10px rgba(41, 48, 56, 0.1), 0px 13px 26px rgba(41, 48, 56, 0.08)'
          }}>
            <p style={{ fontWeight: 600, fontSize: '16px', color: '#323232', marginBottom: '12px' }}>
              What document are you going to create?
            </p>

            {/* Nested input field */}
            <div style={{
              border: '1px solid #D1D5DB',
              borderRadius: '12px',
              padding: '12px',
              display: 'flex',
              flexDirection: 'column',
              gap: '8px',
              background: 'white',
            }}>
              <textarea
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                onKeyDown={handleKeyDown}
                onFocus={handleInputFocus}
                placeholder="Describe the presentation you need"
                rows={2}
                style={{
                  resize: 'none',
                  outline: 'none',
                  border: 'none',
                  fontSize: '14px',
                  lineHeight: '20px',
                  color: '#293038',
                  background: 'transparent',
                  width: '100%',
                  fontFamily: 'inherit',
                }}
              />
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <button type="button" style={{
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  width: '32px', height: '32px', borderRadius: '8px',
                  background: 'rgba(50, 50, 50, 0.13)', border: 'none', cursor: 'pointer',
                }}>
                  <Link2 size={16} color="#464646" />
                </button>
                <button onClick={handleSubmit} style={{
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  width: '32px', height: '32px', borderRadius: '8px',
                  background: '#3355F5', border: 'none', cursor: 'pointer',
                }}>
                  <ArrowUpIcon size={16} color="white" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  )
}

export default LandingPage
