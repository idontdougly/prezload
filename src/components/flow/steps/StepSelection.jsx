import { useState, useEffect, useRef, useMemo, useContext } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Loader2, Plus, X } from 'lucide-react'
import { ArrowUpIcon } from '../../icons/ArrowUpIcon'
import { CheckIcon } from '../../icons/CheckIcon'
import { TemplafyIcon } from '../../shared/TemplafyIcon'
import { CardMorphGuy } from '../../landing/CardMorphGuy'
import { getTemplateAppearance } from '../../../utils/morphShapes'
import { TemplafyMark } from '../../icons/DocflowLoader'
import { MiniTemplateCard } from '../../shared/MiniTemplateCard'
import { TemplateCard } from '../../landing/TemplateCard'
import { templates } from '../../../utils/documentTemplates'
import { useDocument, STAGES, QUESTION_VARIANTS } from '../../../contexts/DocumentContext'
import { useTemplateSearch } from '../../../hooks/useTemplateSearch'
import { ChatCard } from '../../shared/ChatCard'
import { InlineQuestionForm } from '../../shared/InlineQuestionForm'
import { TemplateDrawer, DRAWER_WIDTH } from '../../shared/TemplateDrawer'
import { ThemeDrawer, THEMES } from '../../shared/ThemeDrawer'
import { BrandThemeDialog } from '../../shared/BrandThemeDialog'
import { processSelection } from './processingHelpers'
import { processChatMessage } from '../../../services/gemini'
import { AppLayout, useLayout } from '../../layout/AppLayout'
import { CalloutContext } from '../../../contexts/CalloutContext'
import { ContentGrid } from '../../layout/ContentGrid'
import { HeroContentGrid } from '../../layout/HeroContentGrid'
import { Slot } from '../../../prototype/Slot'

const contentVariants = [ContentGrid, HeroContentGrid]
const chatCardVariants = [ChatCard]

export const MODES = ['Quick', 'Balanced', 'Thorough']
const MODE_TOOLTIPS = {
  'Quick': 'A decent draft',
  'Balanced': 'A well-structured deck',
  'Thorough': 'A detailed and refined presentation',
}

const MODE_DATA = {
  'Quick':    { description: 'Get a solid draft',                    time: 'A few minutes',    bars: 1 },
  'Balanced': { description: 'A well-structured deck',               time: 'Around 5 minutes',  bars: 2 },
  'Thorough': { description: 'A detailed and refined presentation',   time: 'Around 10 minutes', bars: 3 },
}

const SHAPE_COLORS = ['#C7A65D', '#4A61ED', '#464646', '#898989', '#95A3F4']

const Shape1 = ({ color, size }) => (
  <svg width={size} height={size} viewBox="0 0 58 58" fill="none">
    <path d="M45.7619 0C39.5487 16.3019 44.492 34.7506 58.0237 45.7619C41.7218 39.5487 23.2731 44.492 12.2619 58.0237C18.475 41.7218 13.5317 23.2731 0 12.2619C16.3019 18.475 34.7506 13.5317 45.7619 0Z" fill={color} />
  </svg>
)

const Shape2 = ({ color, size }) => (
  <svg width={size} height={size} viewBox="0 0 58 58" fill="none">
    <path d="M45.7619 0C39.5487 16.3019 44.492 34.7506 58.0237 45.7619C41.7218 39.5487 23.2731 44.492 12.2619 58.0237C18.475 41.7218 13.5317 23.2731 0 12.2619C16.3019 18.475 34.7506 13.5317 45.7619 0Z" fill={color} />
  </svg>
)

function randomBetween(min, max) {
  return min + Math.random() * (max - min)
}

function generateShape(id) {
  let x, y
  const zone = Math.random()
  if (zone < 0.3) {
    // Left strip - full height
    x = randomBetween(3, 18)
    y = randomBetween(5, 95)
  } else if (zone < 0.6) {
    // Right strip - full height
    x = randomBetween(82, 97)
    y = randomBetween(5, 95)
  } else if (zone < 0.8) {
    // Top strip - left or right side only (avoid center hero text)
    x = Math.random() < 0.5 ? randomBetween(20, 35) : randomBetween(65, 80)
    y = randomBetween(5, 30)
  } else {
    // Bottom strip
    x = randomBetween(20, 80)
    y = randomBetween(82, 97)
  }

  return {
    id,
    shape: Math.random() > 0.5 ? 1 : 2,
    color: SHAPE_COLORS[Math.floor(Math.random() * SHAPE_COLORS.length)],
    size: randomBetween(8, 19),
    x,
    y,
    rotation: randomBetween(-30, 30),
    delay: randomBetween(0, 0.3),
    duration: randomBetween(2.5, 5),
  }
}

function FloatingShapes() {
  const [shapes, setShapes] = useState([])
  const idCounter = useRef(0)

  useEffect(() => {
    const spawnBatch = () => {
      const count = Math.floor(randomBetween(2, 5))
      const newShapes = Array.from({ length: count }, () => generateShape(idCounter.current++))
      setShapes(prev => [...prev, ...newShapes])

      newShapes.forEach(s => {
        setTimeout(() => {
          setShapes(prev => prev.filter(p => p.id !== s.id))
        }, (s.delay + s.duration) * 1000 + 600)
      })
    }

    spawnBatch()
    const interval = setInterval(spawnBatch, 2000)
    return () => clearInterval(interval)
  }, [])

  return (
    <div style={{ position: 'fixed', inset: 0, overflow: 'hidden', pointerEvents: 'none', zIndex: 0 }}>
      <AnimatePresence>
        {shapes.map(s => {
          const ShapeComponent = s.shape === 1 ? Shape1 : Shape2
          return (
            <motion.div
              key={s.id}
              style={{
                position: 'absolute',
                left: `${s.x}%`,
                top: `${s.y}%`,
                rotate: s.rotation,
              }}
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              transition={{
                scale: { duration: 1.2, ease: [0.22, 1, 0.36, 1], delay: s.delay },
                opacity: { duration: 1.2, ease: 'easeInOut', delay: s.delay },
              }}
            >
              <motion.div
                animate={{ scale: 0.9, opacity: 0 }}
                initial={{ scale: 1, opacity: 1 }}
                transition={{
                  scale: { duration: 1.4, ease: [0.22, 1, 0.36, 1], delay: s.delay + s.duration },
                  opacity: { duration: 1.4, ease: 'easeInOut', delay: s.delay + s.duration },
                }}
              >
                <ShapeComponent color={s.color} size={s.size} />
              </motion.div>
            </motion.div>
          )
        })}
      </AnimatePresence>
    </div>
  )
}

export function StepSelection() {
  const [inputValue, setInputValue] = useState('')
  const [activeSection, setActiveSection] = useState('create')
  const [selectedOption, setSelectedOption] = useState('ai-create')
  const [selectedTemplate, setSelectedTemplateLocal] = useState(null)
  const userChoseExplicitlyRef = useRef(false)
  const selectedOptionRef = useRef('ai-create')
  selectedOptionRef.current = selectedOption
  const [isSearchFocused, setIsSearchFocused] = useState(false)
  const [isInputActive, setIsInputActive] = useState(false)
  const [highlightedIndex, setHighlightedIndex] = useState(-1)

  const { setInput, setTemplate, setAiCreate, setStage, setDocumentType, setDocumentTitle, setQuestions, setQuestionVariant, setAnswer, planSpeed: mode, setPlanSpeed: setMode } = useDocument()
  const [isProcessing, setIsProcessing] = useState(false)
  const [isThinking, setIsThinking] = useState(false)
  const [processingStatus, setProcessingStatus] = useState('Analyzing your request...')
  const [processingSteps, setProcessingSteps] = useState([])

  // Track processing steps as status changes
  useEffect(() => {
    if (isProcessing && processingStatus) {
      setProcessingSteps(prev => {
        // Mark previous steps as done, add new one as active
        const updated = prev.map(s => ({ ...s, status: 'done' }))
        // Don't add duplicates
        if (updated.some(s => s.label === processingStatus)) return updated
        return [...updated, { label: processingStatus, status: 'active' }]
      })
    }
    if (!isProcessing) {
      setProcessingSteps([])
    }
  }, [processingStatus, isProcessing])
  const [chatMessages, setChatMessages] = useState([])
  const [isChatProcessing, setIsChatProcessing] = useState(false)
  const [selectedDrawerTemplate, setSelectedDrawerTemplate] = useState(null)
  const [processingError, setProcessingError] = useState(null)
  const [highlightSubmit, setHighlightSubmit] = useState(false)
  const [submittedSelection, setSubmittedSelection] = useState(null) // { optionId, template }
  const [inlineQuestionsVisible, setInlineQuestionsVisible] = useState(false)
  const [chatCollapsed, setChatCollapsed] = useState(false)
  const [chatForceExpand, setChatForceExpand] = useState(0)
  const [chatForceCollapse, setChatForceCollapse] = useState(0)
  const [inlineQuestionsLoading, setInlineQuestionsLoading] = useState(false)
  const [fieldHighlights, setFieldHighlights] = useState({}) // { fieldId: timestamp }
  const [questionsReadyIndex, setQuestionsReadyIndex] = useState(null) // message index where questions appear
  const prevSelectedOptionRef = useRef(null)
  const documentTypeRef = useRef('')

  // Keep documentType ref in sync
  const { documentType, questions, answers } = useDocument()
  useEffect(() => { documentTypeRef.current = documentType }, [documentType])

  // Intercept setStage(QUESTIONS) - show inline questions instead of navigating
  const setStageIntercepted = (stage) => {
    if (stage === 'SHOW_QUESTIONS') {
      setIsProcessing(false)
      setIsThinking(false)
      const docName = documentTypeRef.current || 'document'

      const introVariants = [
        `I'll put together a ${docName} for you - let me just find the right questions.`,
        `Great, a ${docName} it is. Let me pull up some questions for you.`,
        `On it - I'll get a ${docName} started. Just need to gather a few details first.`,
        `Let's build a ${docName}. Give me a moment to figure out what I need from you.`,
      ]
      const readyVariants = [
        `Here we go - fill these in and we'll be ready to create your ${docName}.`,
        `Alright, answer these and I'll have everything I need for your ${docName}.`,
        `These should do it. Fill in what you can and I'll take it from there.`,
        `Got my questions ready. Fill these out, or just tell me in the chat.`,
      ]
      const pickRandom = (arr) => arr[Math.floor(Math.random() * arr.length)]

      setChatMessages(prev => {
        if (prev.some(m => m.id === 'questions-intro')) return prev
        return [...prev, { id: 'questions-intro', role: 'assistant', content: pickRandom(introVariants) }]
      })
      setTimeout(() => setInlineQuestionsLoading(true), 400)
      setTimeout(() => {
        setInlineQuestionsLoading(false)
        setChatMessages(prev => {
          if (prev.some(m => m.id === 'questions-ready')) return prev
          return [...prev, { id: 'questions-ready', role: 'assistant', content: pickRandom(readyVariants) }]
        })
        setTimeout(() => setInlineQuestionsVisible(true), 750)
      }, 3400)
      return
    }
    setStage(stage)
  }


  // Track the message index where questions form should be inserted after
  useEffect(() => {
    if (inlineQuestionsVisible && questionsReadyIndex === null) {
      setChatMessages(prev => {
        const idx = prev.findIndex(m => m.id === 'questions-ready')
        if (idx >= 0) setQuestionsReadyIndex(idx)
        return prev
      })
    }
  }, [inlineQuestionsVisible, questionsReadyIndex])

  // Handle chat submission when inline questions are visible
  const handleQuestionsChat = async (userMsg) => {
    // Add user message to chat
    setChatMessages(prev => [...prev, { id: Date.now() + '-user', role: 'user', content: userMsg }])
    setInputValue('')
    setIsChatProcessing(true)

    try {
      const formFields = questions.map(q => ({
        id: q.id,
        text: q.text,
        type: q.type || 'text',
        options: q.options || undefined,
      }))

      const result = await processChatMessage({
        message: userMsg,
        documentType: documentTypeRef.current || '',
        formFields,
        currentAnswers: answers,
        additionalContext: answers['additional-context'] || '',
        chatHistory: chatMessages.filter(m => m.role === 'user' || m.role === 'assistant').map(m => ({
          role: m.role,
          content: m.content,
        })),
      })

      setIsChatProcessing(false)

      // Apply field updates from AI extraction
      if (result.fieldUpdates && typeof result.fieldUpdates === 'object') {
        const now = Date.now()
        const newHighlights = {}
        for (const [fieldId, value] of Object.entries(result.fieldUpdates)) {
          if (value !== null && value !== undefined && value !== '') {
            setAnswer(fieldId, value)
            newHighlights[fieldId] = now
          }
        }
        if (Object.keys(newHighlights).length > 0) {
          setFieldHighlights(prev => ({ ...prev, ...newHighlights }))
        }
      }

      // Apply additional context
      if (result.additionalContext) {
        const existing = answers['additional-context'] || ''
        const updated = existing
          ? existing + '\n' + result.additionalContext
          : result.additionalContext
        setAnswer('additional-context', updated)
      }

      // Add AI response to chat
      if (result.chatResponse) {
        setChatMessages(prev => [
          ...prev,
          { id: Date.now() + '-ai', role: 'assistant', content: result.chatResponse },
        ])
      }
    } catch (err) {
      setIsChatProcessing(false)
      setChatMessages(prev => [
        ...prev,
        { id: Date.now() + '-ai', role: 'assistant', content: 'Sorry, I had trouble processing that. Please try again or fill in the fields directly.' },
      ])
    }
  }

  // Highlight submit button when suggestion selection changes
  useEffect(() => {
    if (prevSelectedOptionRef.current != null && prevSelectedOptionRef.current !== selectedOption && inputValue.trim()) {
      setHighlightSubmit(true)
      const timer = setTimeout(() => setHighlightSubmit(false), 100)
      return () => clearTimeout(timer)
    }
    prevSelectedOptionRef.current = selectedOption
  }, [selectedOption, inputValue])

  // Semantic typeahead search with debouncing
  const { results: typeaheadResults, hasResults } = useTemplateSearch(
    inputValue,
    templates.filter(t => t.type === 'aiQuestion'),
    { minChars: 5, debounceMs: 300, maxResults: 4 }
  )

  const showTypeahead = inputValue.trim().length >= 5 && isSearchFocused
  const [showSuggestionsLayout, setShowSuggestionsLayout] = useState(false)

  useEffect(() => {
    if (showTypeahead) {
      setShowSuggestionsLayout(true)
    } else {
      const timer = setTimeout(() => setShowSuggestionsLayout(false), 150)
      return () => clearTimeout(timer)
    }
  }, [showTypeahead])

  useEffect(() => {
    if (typeaheadResults.length === 0 && !userChoseExplicitlyRef.current) {
      setSelectedOption('ai-create')
      setSelectedTemplateLocal(null)
    }
  }, [typeaheadResults]) // eslint-disable-line react-hooks/exhaustive-deps

  const showOverlay = (showTypeahead && isSearchFocused) && !isProcessing && !isThinking
  const showProcessingOverlay = isProcessing && !isThinking

  const handleTemplateClick = (template) => {
    setSelectedDrawerTemplate(template)
  }

  const handleCardClick = async (template) => {
    if (isProcessing || isChatProcessing) return
    setTemplate(template)
    setAiCreate(false)
    setDocumentType(template.name)
    setInput(inputValue || template.name)
    setStage(STAGES.CHAT)
  }

  const handleDrawerProceed = () => {
    if (!selectedDrawerTemplate) return
    setTemplate(selectedDrawerTemplate)
    setAiCreate(false)
    setDocumentType(selectedDrawerTemplate.name)
    setStage(STAGES.CHAT)
  }

  const handleDrawerClose = () => {
    setSelectedDrawerTemplate(null)
  }

  const handleSuggestionSelect = (id, template) => {
    setSelectedOption(id)
    setSelectedTemplateLocal(template || null)
    userChoseExplicitlyRef.current = id !== 'ai-create' && !!template
  }

  const handleSuggestionClick = (id, template) => {
    setSelectedOption(id)
    setSelectedTemplateLocal(template || null)
    userChoseExplicitlyRef.current = id !== 'ai-create' && !!template
    if (template) {
      setTemplate(template)
      setAiCreate(false)
      setDocumentType(template.name)
    } else {
      setTemplate(null)
      setAiCreate(true)
    }
    if (inputValue.trim()) {
      setInput(inputValue)
      setStage(STAGES.CHAT)
    }
  }

  // Store last submit args for retry
  const lastSubmitRef = useRef(null)

  const submitWithSelection = async (optionId, template) => {
    if (!inputValue.trim() || isProcessing || isChatProcessing) return

    setProcessingError(null)
    lastSubmitRef.current = { type: 'selection', optionId, template, inputValue }

    const inChatMode = chatMessages.length > 0
    const userMsg = inputValue

    setInput(inputValue)
    setIsSearchFocused(false)
    setIsInputActive(false)
    setSubmittedSelection({ optionId, template: template || null })

    let chosenTemplate = null
    let aiCreate = false

    if (optionId === 'ai-create') {
      setTemplate(null)
      setAiCreate(true)
      aiCreate = true
      setDocumentType('')
    } else {
      const tmpl = template || templates.find(t => t.id === optionId)
      if (tmpl) {
        setTemplate(tmpl)
        setAiCreate(false)
        setDocumentType(tmpl.name)
        chosenTemplate = tmpl
      }
    }

    // On first submission (not already in chat): add user text
    if (!inChatMode) {
      setChatMessages([
        { id: 'initial-user-msg', role: 'user', content: userMsg },
      ])
      setInputValue('')
    }

    try {
      if (inChatMode) {
        setChatMessages(prev => [...prev, { id: Date.now() + '-user', role: 'user', content: userMsg }])
        setInputValue('')
        setIsChatProcessing(true)

        const result = await processSelection({
          inputValue: userMsg,
          selectedTemplate: chosenTemplate,
          aiCreateEnabled: aiCreate,
          setStatus: () => {},
          setDocumentType,
          setDocumentTitle,
          setQuestions,
          setQuestionVariant,
          setAnswer,
          setStage: setStageIntercepted,
          chatHistory: chatMessages,
        })

        setIsChatProcessing(false)

        if (result?.clarificationResponse) {
          setChatMessages(prev => [
            ...prev,
            { id: Date.now() + '-ai', role: 'assistant', content: result.clarificationResponse },
          ])
        }
      } else if (chosenTemplate) {
        // Document is known - skip thinking, go straight to loading
        setIsProcessing(true)
        setProcessingStatus(`Loading ${chosenTemplate.name}...`)

        const result = await processSelection({
          inputValue,
          selectedTemplate: chosenTemplate,
          aiCreateEnabled: false,
          setStatus: setProcessingStatus,
          setDocumentType,
          setDocumentTitle,
          setQuestions,
          setQuestionVariant,
          setAnswer,
          setStage: setStageIntercepted,
          onThinkingComplete: () => {
            setIsProcessing(false)
          },
          chatHistory: chatMessages,
        })

        if (result?.clarificationResponse) {
          setChatMessages(prev => [
            ...prev,
            { id: Date.now() + '-ai', role: 'assistant', content: result.clarificationResponse },
          ])
          setIsProcessing(false)
        }
      } else {
        // AI create - need to analyze the prompt first
        setIsThinking(true)
        setProcessingStatus('Analyzing your request...')

        const result = await processSelection({
          inputValue,
          selectedTemplate: null,
          aiCreateEnabled: true,
          setStatus: setProcessingStatus,
          setDocumentType,
          setDocumentTitle,
          setQuestions,
          setQuestionVariant,
          setAnswer,
          setStage: setStageIntercepted,
          onThinkingComplete: () => {
            setIsThinking(false)
            setIsProcessing(true)
          },
          chatHistory: chatMessages,
        })

        if (result?.clarificationResponse) {
          setChatMessages(prev => [
            ...prev,
            { id: Date.now() + '-ai', role: 'assistant', content: result.clarificationResponse },
          ])
          setIsThinking(false)
          setIsProcessing(false)
        }
      }
    } catch (err) {
      setIsProcessing(false)
      setIsThinking(false)
      setIsChatProcessing(false)
      setProcessingError(
        err && err.type
          ? { type: err.type, message: err.message }
          : { type: 'error', message: err?.message || 'Something went wrong. Please try again.' }
      )
    }
  }

  const handleSubmit = () => {
    if (!inputValue.trim() || isProcessing || isChatProcessing) return
    setInput(inputValue)
    setQuestions([])
    setDocumentTitle('')
    if (selectedOption !== 'ai-create' && selectedTemplate) {
      setTemplate(selectedTemplate)
      setAiCreate(false)
      setDocumentType(selectedTemplate.name)
    } else {
      setTemplate(null)
      setAiCreate(true)
      setDocumentType('')
    }
    setStage(STAGES.CHAT)
  }


  const totalOptions = showTypeahead ? 1 + typeaheadResults.length : 0

  const selectByIndex = (index) => {
    if (index === typeaheadResults.length) {
      handleSuggestionSelect('ai-create')
    } else {
      const template = typeaheadResults[index]?.template
      if (template) {
        handleSuggestionSelect(template.id, template)
      }
    }
  }

  const handleKeyDown = (e) => {
    if (showTypeahead && totalOptions > 0) {
      if (e.key === 'ArrowDown') {
        e.preventDefault()
        const newIndex = highlightedIndex < 0 ? 0 : (highlightedIndex + 1) % totalOptions
        setHighlightedIndex(newIndex)
      } else if (e.key === 'ArrowUp') {
        e.preventDefault()
        const newIndex = highlightedIndex < 0 ? totalOptions - 1 : (highlightedIndex - 1 + totalOptions) % totalOptions
        setHighlightedIndex(newIndex)
      }
    }

    if (e.key === 'Enter' && inputValue.trim()) {
      e.preventDefault()
      if (showTypeahead && highlightedIndex >= 0) {
        // Commit the highlighted suggestion, then submit
        if (highlightedIndex === typeaheadResults.length) {
          handleSuggestionSelect('ai-create', null)
        } else {
          const tmpl = typeaheadResults[highlightedIndex]?.template
          if (tmpl) handleSuggestionSelect(tmpl.id, tmpl)
        }
        handleSubmit()
      } else {
        handleSubmit()
      }
    }
    if (e.key === 'Escape') {
      setIsSearchFocused(false)
      setHighlightedIndex(-1)
    }
  }

  useEffect(() => {
    if (highlightedIndex > typeaheadResults.length) {
      setHighlightedIndex(-1)
    }
  }, [typeaheadResults.length, highlightedIndex])

  const handleInputFocus = () => {
    setIsSearchFocused(true)
  }

  const handleInputChange = (val) => {
    setInputValue(val)
    if (processingError) setProcessingError(null)
  }

  const handleRetry = () => {
    const last = lastSubmitRef.current
    if (!last) return
    setProcessingError(null)
    if (last.type === 'selection') {
      // Restore input value and re-submit
      setInputValue(last.inputValue)
      setTimeout(() => submitWithSelection(last.optionId, last.template), 0)
    } else {
      setInputValue(last.inputValue)
      setTimeout(() => handleSubmit(), 0)
    }
  }

  const handleOverlayClick = () => {
    setIsSearchFocused(false)
    setIsInputActive(false)
  }

  return (
    <AppLayout
      hideTopBar
      activeSection={activeSection}
      onSectionChange={setActiveSection}
    >
      <SelectionContent
        showOverlay={showOverlay}
        handleOverlayClick={handleOverlayClick}
        isProcessing={isProcessing}
        isThinking={isThinking}
        selectedDrawerTemplate={selectedDrawerTemplate}
        handleTemplateClick={handleTemplateClick}
        handleCardClick={handleCardClick}
        handleDrawerClose={handleDrawerClose}
        handleDrawerProceed={handleDrawerProceed}
        selectedOption={selectedOption}
        selectedTemplate={selectedTemplate}
        inputValue={inputValue}
        setInputValue={handleInputChange}
        handleSubmit={handleSubmit}
        isChatProcessing={isChatProcessing}
        processingStatus={processingStatus}
        processingSteps={processingSteps}
        chatMessages={chatMessages}
        setChatMessages={setChatMessages}
        isInputActive={isInputActive}
        setIsInputActive={setIsInputActive}
        isSearchFocused={isSearchFocused}
        setIsSearchFocused={setIsSearchFocused}
        handleInputFocus={handleInputFocus}
        handleKeyDown={handleKeyDown}
        showTypeahead={showTypeahead}
        showSuggestionsLayout={showSuggestionsLayout}
        typeaheadResults={typeaheadResults}
        highlightedIndex={highlightedIndex}
        handleSuggestionSelect={handleSuggestionSelect}
        handleSuggestionClick={handleSuggestionClick}
        setSelectedOption={setSelectedOption}
        setSelectedTemplateLocal={setSelectedTemplateLocal}
        highlightSubmit={highlightSubmit}
        processingError={processingError}
        handleRetry={handleRetry}
        submittedSelection={submittedSelection}
        inlineQuestionsVisible={inlineQuestionsVisible}
        inlineQuestionsLoading={inlineQuestionsLoading}
        fieldHighlights={fieldHighlights}
        questionsReadyIndex={questionsReadyIndex}
        chatCollapsed={chatCollapsed}
        chatForceExpand={chatForceExpand}
        chatForceCollapse={chatForceCollapse}
        onChatExpandedChange={(expanded) => setChatCollapsed(!expanded)}
        onCollapseChat={() => { setChatCollapsed(true); setChatForceCollapse(prev => prev + 1) }}
        onExpandChat={() => { setChatCollapsed(false); setChatForceExpand(prev => prev + 1) }}
        mode={mode}
        setMode={setMode}
      />
    </AppLayout>
  )
}

function SelectionContent({
  showOverlay, handleOverlayClick, isProcessing, isThinking,
  selectedDrawerTemplate, handleTemplateClick, handleCardClick, handleDrawerClose, handleDrawerProceed,
  selectedOption, selectedTemplate, inputValue, setInputValue, handleSubmit,
  isChatProcessing, processingStatus, processingSteps, chatMessages, setChatMessages,
  isInputActive, setIsInputActive, isSearchFocused, setIsSearchFocused,
  handleInputFocus, handleKeyDown,
  showTypeahead, showSuggestionsLayout, typeaheadResults, highlightedIndex,
  handleSuggestionSelect, handleSuggestionClick,
  setSelectedOption, setSelectedTemplateLocal,
  highlightSubmit,
  processingError, handleRetry,
  submittedSelection,
  inlineQuestionsVisible, inlineQuestionsLoading,
  fieldHighlights, questionsReadyIndex,
  chatCollapsed, chatForceExpand, chatForceCollapse, onChatExpandedChange,
  onCollapseChat, onExpandChat,
  mode, setMode,
}) {
  const { contentOffset } = useLayout()
  const { selectedTheme, setSelectedTheme, documentType } = useDocument()
  const drawerOpen = selectedDrawerTemplate
  const [calloutActive, setCalloutActive] = useState(false)
  const calloutCtx = useMemo(() => ({ calloutActive, setCalloutActive }), [calloutActive])

  return (
    <CalloutContext.Provider value={calloutCtx}>
    <>
      <FloatingShapes />

      <AnimatePresence>
      </AnimatePresence>

      {/* Scrollable content */}
      <motion.div
        className={`flex-1 overflow-x-hidden overflow-y-auto ${showOverlay ? 'pointer-events-none' : ''}`}
        style={{
          marginRight: drawerOpen ? DRAWER_WIDTH : 0,
          transition: 'margin-right 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
          position: 'relative',
        }}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.4 }}
      >
        <Slot
            name="selection-content"
            variants={contentVariants}
            selectedTemplateId={selectedDrawerTemplate?.id}
            onTemplateClick={handleTemplateClick}
            onCardClick={handleCardClick}
            selectedOption={selectedOption}
          >
            <Slot
              name="selection-input"
              variants={selectionInputVariants}
              contentOffset={contentOffset}
              selectedDrawerTemplate={selectedDrawerTemplate}
              selectedOption={selectedOption}
              selectedTemplate={selectedTemplate}
              inputValue={inputValue}
              setInputValue={setInputValue}
              handleSubmit={handleSubmit}
              isProcessing={isProcessing}
              isThinking={isThinking}
              isChatProcessing={isChatProcessing}
              processingStatus={processingStatus}
              processingSteps={processingSteps}
              chatMessages={chatMessages}
              setChatMessages={setChatMessages}
              isInputActive={isInputActive}
              setIsInputActive={setIsInputActive}
              isSearchFocused={isSearchFocused}
              setIsSearchFocused={setIsSearchFocused}
              handleInputFocus={handleInputFocus}
              handleKeyDown={handleKeyDown}
              showTypeahead={showTypeahead}
              showSuggestionsLayout={showSuggestionsLayout}
              typeaheadResults={typeaheadResults}
              highlightedIndex={highlightedIndex}
              handleSuggestionSelect={handleSuggestionSelect}
              handleSuggestionClick={handleSuggestionClick}
              handleTemplateClick={handleTemplateClick}
              setSelectedOption={setSelectedOption}
              setSelectedTemplateLocal={setSelectedTemplateLocal}
              highlightSubmit={highlightSubmit}
              processingError={processingError}
              handleRetry={handleRetry}
              submittedSelection={submittedSelection}
              inlineQuestionsVisible={inlineQuestionsVisible}
              inlineQuestionsLoading={inlineQuestionsLoading}
              fieldHighlights={fieldHighlights}
              questionsReadyIndex={questionsReadyIndex}
              chatForceExpand={chatForceExpand}
              chatForceCollapse={chatForceCollapse}
              onChatExpandedChange={onChatExpandedChange}
              chatCollapsed={chatCollapsed}
              onExpandChat={onExpandChat}
              mode={mode}
              setMode={setMode}
              selectedTheme={selectedTheme}
            />
        </Slot>
      </motion.div>

      {/* Template Detail Drawer */}
      <AnimatePresence>
        {selectedDrawerTemplate && (
          <TemplateDrawer
            key="template-drawer"
            template={selectedDrawerTemplate}
            onClose={handleDrawerClose}
            onProceed={handleDrawerProceed}
          />
        )}
      </AnimatePresence>

    </>
    </CalloutContext.Provider>
  )
}

export const SPARKLE_SVG = (
  <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
    <path d="M45.7619 0C39.5487 16.3019 44.492 34.7506 58.0237 45.7619C41.7218 39.5487 23.2731 44.492 12.2619 58.0237C18.475 41.7218 13.5317 23.2731 0 12.2619C16.3019 18.475 34.7506 13.5317 45.7619 0Z" fill="white" transform="scale(0.2069)"/>
  </svg>
)

export function TemplateDialog({ onClose, onSelect, selectedOption }) {
  const [search, setSearch] = useState('')
  const searchRef = useRef(null)
  const agenticTemplates = templates.filter(t => t.type === 'aiQuestion')
  const filtered = search.trim()
    ? agenticTemplates.filter(t =>
        t.name.toLowerCase().includes(search.toLowerCase()) ||
        (t.description || '').toLowerCase().includes(search.toLowerCase())
      )
    : agenticTemplates

  useEffect(() => { searchRef.current?.focus() }, [])

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.18 }}
      style={{ position: 'fixed', inset: 0, zIndex: 1000, background: 'rgba(0,0,0,0.25)', display: 'flex', alignItems: 'flex-start', justifyContent: 'center', paddingTop: 'calc(100vh / 6)', paddingBottom: 'calc(100vh / 6)' }}
      onClick={onClose}
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.96, y: 8 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.96, y: 8 }}
        transition={{ type: 'spring', stiffness: 380, damping: 22, mass: 0.8 }}
        onClick={e => e.stopPropagation()}
        style={{
          background: '#FAFAFA', borderRadius: 16, width: 480,
          maxHeight: '100%', display: 'flex', flexDirection: 'column',
          overflow: 'hidden', boxShadow: '0px 0px 0px 1px rgba(41,48,56,0.02), 0px 4px 8px rgba(41,48,56,0.05), 0px 12px 24px rgba(41,48,56,0.05)',
        }}
      >
        <div style={{ padding: '16px 16px 12px', borderBottom: '1px solid #f0f0f0', background: 'white' }}>
          <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: 8 }}>
            <div style={{ fontSize: 18, fontWeight: 700, color: '#1a1a1a', fontFamily: "'Garant', 'Google Sans', 'Plus Jakarta Sans', sans-serif" }}>Powered by dedicated document agents:</div>
            <button
              onClick={onClose}
              onMouseEnter={e => e.currentTarget.style.background = 'rgba(27,27,27,0.06)'}
              onMouseLeave={e => e.currentTarget.style.background = 'none'}
              style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', width: 28, height: 28, borderRadius: 6, border: 'none', background: 'none', cursor: 'pointer', color: '#888', flexShrink: 0, marginTop: -4 }}
            >
              <X size={16} />
            </button>
          </div>

          <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
            <svg width="12" height="12" viewBox="0 0 12 12" fill="none" xmlns="http://www.w3.org/2000/svg" style={{ position: 'absolute', left: 10, pointerEvents: 'none', flexShrink: 0 }}><path d="M4.5 0C6.98528 0 9 2.01472 9 4.5C9 5.38044 8.74564 6.20086 8.30859 6.89453L11.8281 10.4141L10.4141 11.8281L6.89453 8.30859C6.20086 8.74564 5.38044 9 4.5 9C2.01472 9 0 6.98528 0 4.5C0 2.01472 2.01472 0 4.5 0ZM4.5 2C3.11929 2 2 3.11929 2 4.5C2 5.88071 3.11929 7 4.5 7C5.88071 7 7 5.88071 7 4.5C7 3.11929 5.88071 2 4.5 2Z" fill="#464646"/></svg>
            <input
              ref={searchRef}
              data-no-jump="true"
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="Search presentation types"
              style={{
                width: '100%', height: 32, border: '1px solid #898989', borderRadius: 6,
                padding: '0 12px 0 28px', fontSize: 14, outline: 'none',
                color: '#293038', background: 'white', boxSizing: 'border-box',
                fontFamily: "'Open Sans', sans-serif", fontWeight: 400,
              }}
            />
          </div>
        </div>
        <div style={{ overflowY: 'auto', padding: '8px 8px 12px', background: '#FAFAFA' }}>
          <div style={{ background: '#FAFAFA', borderRadius: 12, padding: 4, display: 'flex', flexDirection: 'column', gap: 2 }}>
          {/* Create from scratch — only when not searching or no results */}
          {(!search.trim() || filtered.length === 0) && (() => {
            const isSelected = selectedOption === 'ai-create'
            return (
              <button
                type="button"
                onClick={() => onSelect('ai-create', null)}
                style={{
                  display: 'flex', alignItems: 'center', gap: 16,
                  padding: '14px 12px', borderRadius: 8, cursor: 'pointer',
                  background: isSelected ? 'white' : 'transparent',
                  boxShadow: isSelected ? '0 0 0 1px rgba(41,48,56,0.02), 0 4px 8px rgba(41,48,56,0.05), 0 12px 24px rgba(41,48,56,0.05)' : 'none',
                  border: 'none', width: '100%', textAlign: 'left', fontFamily: 'inherit',
                  transition: 'box-shadow 0.15s ease',
                }}
              >
                <div aria-hidden="true" style={{ width: 16, height: 16, borderRadius: 8, flexShrink: 0, background: isSelected ? '#3355F5' : 'white', border: isSelected ? 'none' : '1.5px solid #A0A0A0', display: 'flex', alignItems: 'center', justifyContent: 'center', boxSizing: 'border-box' }}>
                  {isSelected && <CheckIcon size={11} color="white" />}
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 16, flex: 1, minWidth: 0 }}>
                  <div style={{ width: 36, height: 36, borderRadius: 8, background: '#323232', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                    {SPARKLE_SVG}
                  </div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontSize: 14, fontWeight: 600, color: '#293038', lineHeight: '20px', fontFamily: "'Garant', 'Google Sans', 'Plus Jakarta Sans', sans-serif" }}>Create from scratch</div>
                    <div style={{ fontSize: 12, color: '#595959', marginTop: 2 }}>Let AI guide you with questions</div>
                  </div>
                </div>
              </button>
            )
          })()}

          {filtered.length === 0 && search.trim() && (
            <div style={{ padding: '12px 16px', fontSize: 13, color: '#aaa' }}>No results for "{search}"</div>
          )}

          {filtered.map(t => {
            const { color: morphColor, shapeIndex: morphShape } = getTemplateAppearance(t)
            const isSelected = selectedOption === t.id
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => onSelect(t.id, t)}
                style={{
                  display: 'flex', alignItems: 'center', gap: 16,
                  padding: '14px 12px', borderRadius: 8, cursor: 'pointer',
                  background: isSelected ? 'white' : 'transparent',
                  boxShadow: isSelected ? '0 0 0 1px rgba(41,48,56,0.02), 0 4px 8px rgba(41,48,56,0.05), 0 12px 24px rgba(41,48,56,0.05)' : 'none',
                  border: 'none', width: '100%', textAlign: 'left', fontFamily: 'inherit',
                  transition: 'box-shadow 0.15s ease',
                }}
              >
                <div aria-hidden="true" style={{ width: 16, height: 16, borderRadius: 8, flexShrink: 0, background: isSelected ? '#3355F5' : 'white', border: isSelected ? 'none' : '1.5px solid #A0A0A0', display: 'flex', alignItems: 'center', justifyContent: 'center', boxSizing: 'border-box' }}>
                  {isSelected && <CheckIcon size={11} color="white" />}
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 16, flex: 1, minWidth: 0 }}>
                  <div style={{ width: 36, height: 36, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                    <CardMorphGuy color={morphColor} shapeIndex={morphShape} size={36} />
                  </div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontSize: 14, fontWeight: 600, color: '#293038', lineHeight: '20px', fontFamily: "'Garant', 'Google Sans', 'Plus Jakarta Sans', sans-serif" }}>{t.name}</div>
                    {t.description && (
                      <div style={{ fontSize: 12, color: '#595959', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', marginTop: 2 }}>{t.description}</div>
                    )}
                  </div>
                </div>
              </button>
            )
          })}
          </div>
        </div>
      </motion.div>
    </motion.div>
  )
}

function TypeaheadOption({ label, seed, aiCreate, checked, onClick }) {
  const [hovered, setHovered] = useState(false)
  return (
    <div
      onClick={onClick}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        display: 'flex', alignItems: 'center', gap: 12,
        padding: '13px 16px',
        background: hovered ? '#F1F1F1' : 'transparent',
        cursor: 'pointer', transition: 'background 0.35s ease',
      }}
    >
      <div style={{
        width: 24, height: 24, borderRadius: 12, flexShrink: 0,
        background: checked ? '#3355F5' : hovered ? '#e8e8e8' : '#F1F1F1',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        transition: 'background 0.35s ease',
      }}>
        {checked && <CheckIcon size={12} color="white" />}
      </div>
      {aiCreate ? (
        <div style={{ width: 28, height: 28, borderRadius: 8, background: '#323232', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
          <svg width="12" height="12" viewBox="0 0 12 12" fill="none" xmlns="http://www.w3.org/2000/svg">
            <g clipPath="url(#clip0_5329_6236)">
              <path d="M4 4C4.26522 4 4.51949 4.10543 4.70703 4.29297C4.87117 4.45711 4.97243 4.67237 4.99512 4.90137L5.00977 5.19727C5.05515 5.65526 5.25765 6.08578 5.58594 6.41406C5.91422 6.74235 6.34474 6.94485 6.80273 6.99023L7.09863 7.00488C7.32763 7.02757 7.54289 7.12883 7.70703 7.29297C7.89457 7.48051 8 7.73478 8 8C8 8.26522 7.89457 8.51949 7.70703 8.70703C7.54289 8.87117 7.32763 8.97243 7.09863 8.99512L6.80273 9.00977C6.34474 9.05515 5.91422 9.25765 5.58594 9.58594C5.25765 9.91422 5.05515 10.3447 5.00977 10.8027L4.99512 11.0986C4.97243 11.3276 4.87117 11.5429 4.70703 11.707C4.51949 11.8946 4.26522 12 4 12C3.73478 12 3.48051 11.8946 3.29297 11.707C3.12883 11.5429 3.02757 11.3276 3.00488 11.0986L2.99023 10.8027C2.94485 10.3447 2.74235 9.91422 2.41406 9.58594C2.08578 9.25765 1.65526 9.05515 1.19727 9.00977L0.901367 8.99512C0.672368 8.97243 0.457112 8.87117 0.292969 8.70703C0.105432 8.51949 0 8.26522 0 8C0 7.73478 0.105432 7.48051 0.292969 7.29297C0.457112 7.12883 0.672368 7.02757 0.901367 7.00488L1.19727 6.99023C1.65526 6.94485 2.08578 6.74235 2.41406 6.41406C2.74235 6.08578 2.94485 5.65526 2.99023 5.19727L3.00488 4.90137C3.02757 4.67237 3.12883 4.45711 3.29297 4.29297C3.48051 4.10543 3.73478 4 4 4ZM9.5 0C9.66576 0 9.82517 0.065407 9.94238 0.182617C10.0596 0.299827 10.125 0.45924 10.125 0.625C10.1255 0.956358 10.2579 1.27351 10.4922 1.50781C10.7265 1.74212 11.0436 1.87447 11.375 1.875C11.5408 1.875 11.7002 1.94041 11.8174 2.05762C11.9346 2.17483 12 2.33424 12 2.5C12 2.66576 11.9346 2.82517 11.8174 2.94238C11.7002 3.05959 11.5408 3.125 11.375 3.125C11.0436 3.12553 10.7265 3.25788 10.4922 3.49219C10.2579 3.72649 10.1255 4.04364 10.125 4.375C10.125 4.54076 10.0596 4.70017 9.94238 4.81738C9.82517 4.93459 9.66576 5 9.5 5C9.33424 5 9.17483 4.93459 9.05762 4.81738C8.94041 4.70017 8.875 4.54076 8.875 4.375C8.87447 4.04364 8.74212 3.72649 8.50781 3.49219C8.27351 3.25788 7.95636 3.12553 7.625 3.125C7.45924 3.125 7.29983 3.05959 7.18262 2.94238C7.06541 2.82517 7 2.66576 7 2.5C7 2.33424 7.06541 2.17483 7.18262 2.05762C7.29983 1.94041 7.45924 1.875 7.625 1.875C7.95636 1.87447 8.27351 1.74212 8.50781 1.50781C8.74212 1.27351 8.87447 0.956358 8.875 0.625C8.875 0.45924 8.94041 0.299827 9.05762 0.182617C9.17483 0.065407 9.33424 0 9.5 0Z" fill="white"/>
            </g>
            <defs>
              <clipPath id="clip0_5329_6236"><rect width="12" height="12" fill="white"/></clipPath>
            </defs>
          </svg>
        </div>
      ) : (
        <div style={{ width: 28, height: 28, borderRadius: 8, overflow: 'hidden', flexShrink: 0, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <TemplafyIcon seed={seed} size={12} />
        </div>
      )}
      <span style={{ flex: 1, fontSize: 14, color: '#464646', lineHeight: '20px', fontWeight: checked ? 600 : 400 }}>{label}</span>
    </div>
  )
}

function UploadContextDialog({ onClose }) {
  const [dragOver, setDragOver] = useState(false)
  const fileInputRef = useRef(null)

  const handleDrop = (e) => {
    e.preventDefault()
    setDragOver(false)
  }

  return (
    <div style={{ position: 'fixed', inset: 0, zIndex: 1000, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <div style={{ position: 'absolute', inset: 0, background: 'rgba(0,0,0,0.35)' }} onClick={onClose} />
      <div style={{
        position: 'relative', width: 520, background: '#fff',
        borderRadius: 16, boxShadow: '0 8px 40px rgba(0,0,0,0.18)',
        display: 'flex', flexDirection: 'column', overflow: 'hidden',
      }}>
        {/* Header */}
        <div style={{ height: 52, padding: '0 16px 0 24px', borderBottom: '1px solid #f0f0f0', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexShrink: 0 }}>
          <span style={{ fontFamily: 'Garant, "Google Sans", "Plus Jakarta Sans", sans-serif', fontWeight: 700, fontSize: 18, color: '#1a1a1a' }}>
            Upload file for context
          </span>
          <button
            onClick={onClose}
            style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', width: 30, height: 30, border: 'none', background: 'none', cursor: 'pointer', borderRadius: 8, color: '#888' }}
            onMouseEnter={e => e.currentTarget.style.background = '#F1F1F1'}
            onMouseLeave={e => e.currentTarget.style.background = 'none'}
          >
            <X size={16} />
          </button>
        </div>

        <div style={{ padding: '20px 24px 24px', display: 'flex', flexDirection: 'column', gap: 12 }}>
          {/* Drop zone */}
          <div
            onDragOver={e => { e.preventDefault(); setDragOver(true) }}
            onDragLeave={() => setDragOver(false)}
            onDrop={handleDrop}
            style={{
              border: `2px dashed ${dragOver ? '#4A61ED' : '#ccc'}`,
              borderRadius: 12, padding: '32px 24px',
              display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8,
              background: dragOver ? '#f0f3ff' : 'transparent',
              transition: 'border-color 0.15s, background 0.15s',
            }}
          >
            <span style={{ fontWeight: 700, fontSize: 16, color: '#323232' }}>Drag and drop your files here</span>
            <span style={{ fontSize: 13, color: '#888', textAlign: 'center' }}>
              Allowed extensions: .DOCX, .XLSX, .PPTX, .PDF. Max size: 50 MB. Max files: 3.
            </span>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12, width: '100%', margin: '8px 0' }}>
              <div style={{ flex: 1, height: 1, background: '#e0e0e0' }} />
              <span style={{ fontSize: 13, color: '#aaa' }}>or</span>
              <div style={{ flex: 1, height: 1, background: '#e0e0e0' }} />
            </div>
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: 15, fontWeight: 600, color: '#4A61ED', padding: 0 }}
            >
              Browse to upload
            </button>
            <input ref={fileInputRef} type="file" accept=".docx,.xlsx,.pptx,.pdf" multiple style={{ display: 'none' }} />
          </div>

          {/* Info box */}
          <div style={{ background: '#EEEFFE', borderRadius: 10, padding: '14px 16px', display: 'flex', flexDirection: 'column', gap: 4 }}>
            <span style={{ fontWeight: 700, fontSize: 14, color: '#323232' }}>Using file text for context</span>
            <span style={{ fontSize: 14, color: '#464646', lineHeight: '20px' }}>
              The agent can read the text in your files and use it as context. It cannot see or reuse visuals like images, charts and diagrams.
            </span>
          </div>
        </div>

        {/* Footer */}
        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8, padding: '16px 24px', borderTop: '1px solid #f0f0f0' }}>
          <button
            onClick={onClose}
            style={{ padding: '6px 16px', borderRadius: 8, border: 'none', background: 'rgba(50,50,50,0.1)', cursor: 'pointer', fontWeight: 600, fontSize: 14, color: '#464646' }}
            onMouseEnter={e => e.currentTarget.style.background = 'rgba(50,50,50,0.18)'}
            onMouseLeave={e => e.currentTarget.style.background = 'rgba(50,50,50,0.1)'}
          >
            Cancel
          </button>
          <button
            style={{ padding: '6px 16px', borderRadius: 8, border: 'none', background: '#4A61ED', cursor: 'pointer', fontWeight: 600, fontSize: 14, color: '#fff' }}
            onMouseEnter={e => e.currentTarget.style.background = '#3D54E0'}
            onMouseLeave={e => e.currentTarget.style.background = '#4A61ED'}
          >
            Add context
          </button>
        </div>
      </div>
    </div>
  )
}

export function SlideCountOption({ label, isSelected, onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      role="option"
      aria-selected={isSelected}
      style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '10px 8px', borderRadius: 8, cursor: 'pointer', background: isSelected ? 'white' : 'transparent', boxShadow: isSelected ? '0 0 0 1px rgba(41,48,56,0.02), 0 4px 8px rgba(41,48,56,0.05), 0 12px 24px rgba(41,48,56,0.05)' : 'none', border: 'none', width: '100%', fontFamily: 'inherit', textAlign: 'left', transition: 'box-shadow 0.15s ease' }}
    >
      <div aria-hidden="true" style={{ width: 16, height: 16, borderRadius: 8, flexShrink: 0, background: isSelected ? '#3355F5' : 'white', border: isSelected ? 'none' : '1.5px solid #A0A0A0', display: 'flex', alignItems: 'center', justifyContent: 'center', boxSizing: 'border-box' }}>
        {isSelected && <CheckIcon size={10} color="white" />}
      </div>
      <span style={{ fontSize: 14, fontWeight: isSelected ? 600 : 400, color: '#293038' }}>{label}</span>
    </button>
  )
}

export function TextDensityCard({ opt, isActive, onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      role="option"
      aria-selected={isActive}
      aria-label={`${opt.label}: ${opt.description}`}
      style={{
        display: 'flex', flexDirection: 'column', alignItems: 'flex-start',
        width: 175, flexShrink: 0, padding: '10px 10px 12px', borderRadius: 10, cursor: 'pointer',
        background: isActive ? 'white' : 'transparent',
        border: '1.5px solid transparent',
        boxShadow: isActive ? '0 0 0 1px rgba(41,48,56,0.02), 0 4px 8px rgba(41,48,56,0.05), 0 12px 24px rgba(41,48,56,0.05)' : 'none',
        transition: 'box-shadow 0.15s ease',
        boxSizing: 'border-box',
        fontFamily: 'inherit', textAlign: 'left',
      }}
    >
      {/* Document preview block */}
      <div aria-hidden="true" style={{
        width: '100%', borderRadius: 6,
        background: 'white',
        boxShadow: '0px 0px 0px 1px rgba(41,48,56,0.06), 0px 2px 4px rgba(41,48,56,0.03), 0px 6px 12px rgba(41,48,56,0.03)',
        boxSizing: 'border-box', marginBottom: 10,
        aspectRatio: '16 / 9', position: 'relative', overflow: 'hidden',
        ...(opt.id !== 'auto' && { display: 'flex', flexDirection: 'column', justifyContent: 'center', padding: '24px', gap: opt.lineGap }),
      }}>
        {opt.id === 'none' ? (
          <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <svg width="36" height="28" viewBox="0 0 36 28" fill="none" xmlns="http://www.w3.org/2000/svg">
              <rect x="0.5" y="0.5" width="35" height="5" rx="2.5" stroke="#CACACA" strokeDasharray="3 2" />
              <rect x="0.5" y="7.5" width="35" height="5" rx="2.5" stroke="#CACACA" strokeDasharray="3 2" />
              <rect x="0.5" y="14.5" width="35" height="5" rx="2.5" stroke="#CACACA" strokeDasharray="3 2" />
              <rect x="0.5" y="21.5" width="22" height="5" rx="2.5" stroke="#CACACA" strokeDasharray="3 2" />
            </svg>
          </div>
        ) : opt.id === 'auto' ? (
          <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <svg width="24" height="24" viewBox="0 0 12 12" fill="none" xmlns="http://www.w3.org/2000/svg"><g clipPath="url(#auto-sparkle)"><path d="M4 4C4.26522 4 4.51949 4.10543 4.70703 4.29297C4.87117 4.45711 4.97243 4.67237 4.99512 4.90137L5.00977 5.19727C5.05515 5.65526 5.25765 6.08578 5.58594 6.41406C5.91422 6.74235 6.34474 6.94485 6.80273 6.99023L7.09863 7.00488C7.32763 7.02757 7.54289 7.12883 7.70703 7.29297C7.89457 7.48051 8 7.73478 8 8C8 8.26522 7.89457 8.51949 7.70703 8.70703C7.54289 8.87117 7.32763 8.97243 7.09863 8.99512L6.80273 9.00977C6.34474 9.05515 5.91422 9.25765 5.58594 9.58594C5.25765 9.91422 5.05515 10.3447 5.00977 10.8027L4.99512 11.0986C4.97243 11.3276 4.87117 11.5429 4.70703 11.707C4.51949 11.8946 4.26522 12 4 12C3.73478 12 3.48051 11.8946 3.29297 11.707C3.12883 11.5429 3.02757 11.3276 3.00488 11.0986L2.99023 10.8027C2.94485 10.3447 2.74235 9.91422 2.41406 9.58594C2.08578 9.25765 1.65526 9.05515 1.19727 9.00977L0.901367 8.99512C0.672368 8.97243 0.457112 8.87117 0.292969 8.70703C0.105432 8.51949 0 8.26522 0 8C0 7.73478 0.105432 7.48051 0.292969 7.29297C0.457112 7.12883 0.672368 7.02757 0.901367 7.00488L1.19727 6.99023C1.65526 6.94485 2.08578 6.74235 2.41406 6.41406C2.74235 6.08578 2.94485 5.65526 2.99023 5.19727L3.00488 4.90137C3.02757 4.67237 3.12883 4.45711 3.29297 4.29297C3.48051 4.10543 3.73478 4 4 4ZM9.5 0C9.66576 0 9.82517 0.065407 9.94238 0.182617C10.0596 0.299827 10.125 0.45924 10.125 0.625C10.1255 0.956358 10.2579 1.27351 10.4922 1.50781C10.7265 1.74212 11.0436 1.87447 11.375 1.875C11.5408 1.875 11.7002 1.94041 11.8174 2.05762C11.9346 2.17483 12 2.33424 12 2.5C12 2.66576 11.9346 2.82517 11.8174 2.94238C11.7002 3.05959 11.5408 3.125 11.375 3.125C11.0436 3.12553 10.7265 3.25788 10.4922 3.49219C10.2579 3.72649 10.1255 4.04364 10.125 4.375C10.125 4.54076 10.0596 4.70017 9.94238 4.81738C9.82517 4.93459 9.66576 5 9.5 5C9.33424 5 9.17483 4.93459 9.05762 4.81738C8.94041 4.70017 8.875 4.54076 8.875 4.375C8.87447 4.04364 8.74212 3.72649 8.50781 3.49219C8.27351 3.25788 7.95636 3.12553 7.625 3.125C7.45924 3.125 7.29983 3.05959 7.18262 2.94238C7.06541 2.82517 7 2.66576 7 2.5C7 2.33424 7.06541 2.17483 7.18262 2.05762C7.29983 1.94041 7.45924 1.875 7.625 1.875C7.95636 1.87447 8.27351 1.74212 8.50781 1.50781C8.74212 1.27351 8.87447 0.956358 8.875 0.625C8.875 0.45924 8.94041 0.299827 9.05762 0.182617C9.17483 0.065407 9.33424 0 9.5 0Z" fill="#CACACA"/></g><defs><clipPath id="auto-sparkle"><rect width="12" height="12" fill="white"/></clipPath></defs></svg>
          </div>
        ) : (
          Array.from({ length: opt.lineCount }).map((_, i) => (
            <div key={i} style={{
              height: 3, borderRadius: 1.5,
              background: '#CACACA',
              width: i === opt.lineCount - 1 ? '55%' : i % 3 === 1 ? '85%' : '100%',
              flexShrink: 0,
            }} />
          ))
        )}
      </div>

      {/* Label row with selection circle */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
        <div aria-hidden="true" style={{
          width: 16, height: 16, borderRadius: 8, flexShrink: 0,
          background: isActive ? '#3355F5' : 'white',
          border: isActive ? 'none' : '1.5px solid #A0A0A0',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          boxSizing: 'border-box',
        }}>
          {isActive && <CheckIcon size={11} color="white" />}
        </div>
        <span style={{ fontSize: 13, fontWeight: 600, color: '#1a1a1a', whiteSpace: 'nowrap', fontFamily: 'Garant, "Google Sans", "Plus Jakarta Sans", sans-serif' }}>{opt.label}</span>
      </div>
    </button>
  )
}

export function AiEffortCard({ modeKey, isActive, onClick }) {
  const data = MODE_DATA[modeKey]
  return (
    <button
      type="button"
      onClick={onClick}
      role="option"
      aria-selected={isActive}
      aria-label={`${modeKey}: ${data.description}. ${data.time}`}
      style={{
        display: 'flex', flexDirection: 'row', alignItems: 'stretch', gap: 12,
        width: 200, height: 120, padding: '10px 12px 12px', borderRadius: 10, cursor: 'pointer',
        background: isActive ? 'white' : '#F1F1F1',
        border: '1.5px solid transparent',
        boxShadow: isActive ? '0 0 0 1px rgba(41,48,56,0.02), 0 4px 8px rgba(41,48,56,0.05), 0 12px 24px rgba(41,48,56,0.05)' : 'none',
        transition: 'box-shadow 0.15s ease',
        boxSizing: 'border-box',
        fontFamily: 'inherit', textAlign: 'left',
      }}
    >
      <div aria-hidden="true" style={{
        width: 16, height: 16, borderRadius: 8, flexShrink: 0, marginTop: 3, alignSelf: 'flex-start',
        background: isActive ? '#3355F5' : 'white',
        border: isActive ? 'none' : '1.5px solid #A0A0A0',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        boxSizing: 'border-box',
      }}>
        {isActive && <CheckIcon size={11} color="white" />}
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', minWidth: 0, flex: 1 }}>
        <span style={{ fontSize: 16, fontWeight: 700, color: '#1a1a1a', whiteSpace: 'nowrap', fontFamily: 'Garant, "Google Sans", "Plus Jakarta Sans", sans-serif', marginBottom: 3 }}>{modeKey}</span>
        <span style={{ fontSize: 14, color: '#595959', lineHeight: '18px', flex: 1, marginTop: -4 }}>{data.description}</span>
        <span style={{ fontSize: 12, color: '#767676', lineHeight: '16px', marginTop: 8 }}>{data.time}</span>
      </div>
    </button>
  )
}

export function AiEffortDialog({ selectedMode, onSelect, onClose }) {
  return (
    <div
      style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.45)', zIndex: 200, display: 'flex', alignItems: 'center', justifyContent: 'center' }}
      onClick={onClose}
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.94, y: 10 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.97, y: 4, transition: { duration: 0.12, ease: 'easeIn' } }}
        transition={{ type: 'spring', stiffness: 420, damping: 20 }}
        onClick={e => e.stopPropagation()}
        style={{ background: 'white', borderRadius: 20, overflow: 'hidden', display: 'flex', flexDirection: 'column', boxShadow: '0 24px 80px rgba(0,0,0,0.18)' }}
      >
        {/* Header */}
        <div style={{ height: 52, padding: '0 16px 0 24px', borderBottom: '1px solid #f0f0f0', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexShrink: 0 }}>
          <span style={{ fontSize: 18, fontWeight: 700, color: '#1a1a1a', fontFamily: 'Garant, "Google Sans", "Plus Jakarta Sans", sans-serif' }}>AI effort</span>
          <button onClick={onClose} style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', width: 30, height: 30, borderRadius: 8, border: 'none', background: 'none', cursor: 'pointer', color: '#888' }}
            onMouseEnter={e => e.currentTarget.style.background = '#F1F1F1'}
            onMouseLeave={e => e.currentTarget.style.background = 'none'}
          >
            <X size={16} />
          </button>
        </div>
        {/* Cards */}
        <div style={{ padding: 20, display: 'flex', gap: 12 }}>
          {MODES.map(m => (
            <AiEffortCard
              key={m}
              modeKey={m}
              isActive={selectedMode === m}
              onClick={() => { onSelect(m); onClose() }}
            />
          ))}
        </div>
      </motion.div>
    </div>
  )
}

export const TEXT_DENSITY_OPTIONS = [
  { id: 'auto',     label: 'Auto',             description: 'AI decides',        lineCount: 4, lineGap: 4 },
  { id: 'none',     label: 'No text (skeleton)', description: 'Layout only',      lineCount: 0, lineGap: 0 },
  { id: 'minimal',  label: 'Minimal',           description: 'Spacious',          lineCount: 2, lineGap: 10 },
  { id: 'balanced', label: 'Balanced',          description: 'Standard',          lineCount: 4, lineGap: 5 },
  { id: 'dense',    label: 'Detailed',          description: 'Information-rich',  lineCount: 6, lineGap: 2 },
]


export function SlideCountDialog({ slideCount, onSelect, onClose }) {
  return (
    <div
      style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.45)', zIndex: 200, display: 'flex', alignItems: 'center', justifyContent: 'center' }}
      onClick={onClose}
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.94, y: 10 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.96, y: 8 }}
        transition={{ type: 'spring', stiffness: 420, damping: 20 }}
        onClick={e => e.stopPropagation()}
        style={{ background: 'white', borderRadius: 20, width: 360, overflow: 'hidden', display: 'flex', flexDirection: 'column', boxShadow: '0 24px 80px rgba(0,0,0,0.18)' }}
      >
        <div style={{ height: 52, padding: '0 16px 0 24px', borderBottom: '1px solid #f0f0f0', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexShrink: 0 }}>
          <span style={{ fontSize: 18, fontWeight: 700, color: '#1a1a1a', fontFamily: 'Garant, "Google Sans", "Plus Jakarta Sans", sans-serif' }}>Slide count</span>
          <button onClick={onClose} style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', width: 30, height: 30, borderRadius: 8, border: 'none', background: 'none', cursor: 'pointer', color: '#888' }}
            onMouseEnter={e => e.currentTarget.style.background = '#F1F1F1'}
            onMouseLeave={e => e.currentTarget.style.background = 'none'}
          >
            <X size={16} />
          </button>
        </div>
        <div style={{ padding: '8px 16px 16px' }}>
          {['Auto', '5–10 slides', '10–20 slides', '20–30 slides'].map(opt => (
            <SlideCountOption key={opt} label={opt} isSelected={slideCount === opt} onClick={() => { onSelect(opt); onClose() }} />
          ))}
        </div>
      </motion.div>
    </div>
  )
}

export function TextDensityDialog({ textDensity, onSelect, onClose }) {
  return (
    <div
      style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.45)', zIndex: 200, display: 'flex', alignItems: 'center', justifyContent: 'center' }}
      onClick={onClose}
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.94, y: 10 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.96, y: 8 }}
        transition={{ type: 'spring', stiffness: 420, damping: 20 }}
        onClick={e => e.stopPropagation()}
        style={{ background: 'white', borderRadius: 20, overflow: 'hidden', display: 'flex', flexDirection: 'column', boxShadow: '0 24px 80px rgba(0,0,0,0.18)' }}
      >
        <div style={{ height: 52, padding: '0 16px 0 24px', borderBottom: '1px solid #f0f0f0', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexShrink: 0 }}>
          <span style={{ fontSize: 18, fontWeight: 700, color: '#1a1a1a', fontFamily: 'Garant, "Google Sans", "Plus Jakarta Sans", sans-serif' }}>Text amount</span>
          <button onClick={onClose} style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', width: 30, height: 30, borderRadius: 8, border: 'none', background: 'none', cursor: 'pointer', color: '#888' }}
            onMouseEnter={e => e.currentTarget.style.background = '#F1F1F1'}
            onMouseLeave={e => e.currentTarget.style.background = 'none'}
          >
            <X size={16} />
          </button>
        </div>
        <div style={{ padding: '16px', display: 'flex', gap: 8 }}>
          {TEXT_DENSITY_OPTIONS.map(opt => (
            <TextDensityCard key={opt.id} opt={opt} isActive={textDensity === opt.label} onClick={() => { onSelect(opt.label); onClose() }} />
          ))}
        </div>
      </motion.div>
    </div>
  )
}

export function ThemePickerDialog(props) {
  return <BrandThemeDialog {...props} />
}

function SimpleInputWithSpeed({ inputValue, setInputValue, handleSubmit, handleKeyDown, handleInputFocus, isInputActive, setIsInputActive, setIsSearchFocused, mode, setMode, selectedTheme, typeaheadResults, selectedOption, selectedTemplate, onSuggestionSelect }) {
  const inputRef = useRef(null)
  const skipNextFocusOverlay = useRef(true)
  const [templateBrowserOpen, setTemplateBrowserOpen] = useState(false)
  const [uploadDialogOpen, setUploadDialogOpen] = useState(false)
  const [themeDialogOpen, setThemeDialogOpen] = useState(false)
  const [protoDialogState, setProtoDialogState] = useState('work-email')
  const [slideCountOpen, setSlideCountOpen] = useState(false)
  const [textDensityOpen, setTextDensityOpen] = useState(false)
  const [modeDropdownOpen, setModeDropdownOpen] = useState(false)
  const [slideCount, setSlideCount] = useState('Auto')
  const [textDensity, setTextDensity] = useState('Auto')
  const calloutDismissedRef = useRef(false)
  const [calloutDismissed, setCalloutDismissed] = useState(false)
  const { setSelectedTheme } = useDocument()
  const { setCalloutActive } = useContext(CalloutContext) ?? {}

  const CALLOUT_TITLES = ["Wanna swap?", "Should I change?", "Different document?", "Switch?"]
  const calloutTitleRef = useRef(CALLOUT_TITLES[Math.floor(Math.random() * CALLOUT_TITLES.length)])

  // Reset dismissed when input drops below threshold; pick a new title each time
  useEffect(() => {
    if (inputValue.trim().length < 5) {
      setCalloutDismissed(false)
      calloutTitleRef.current = CALLOUT_TITLES[Math.floor(Math.random() * CALLOUT_TITLES.length)]
    }
  }, [inputValue])

  const calloutVisible = inputValue.trim().length >= 5 && typeaheadResults.length > 0 && !calloutDismissed
    && !themeDialogOpen && !slideCountOpen && !textDensityOpen && !modeDropdownOpen
    && !typeaheadResults.some(r => r.template.id === selectedTemplate?.id)

  const prevCalloutVisibleRef = useRef(false)
  useEffect(() => {
    if (calloutVisible && !prevCalloutVisibleRef.current) {
      calloutTitleRef.current = CALLOUT_TITLES[Math.floor(Math.random() * CALLOUT_TITLES.length)]
    }
    prevCalloutVisibleRef.current = calloutVisible
    setCalloutActive?.(calloutVisible)
  }, [calloutVisible])


  const selectedThemeData = THEMES.find(t => t.id === selectedTheme)

  const closeAllDropdowns = () => { setSlideCountOpen(false); setTextDensityOpen(false); setModeDropdownOpen(false) }

  // Close dropdowns on outside click without a fixed backdrop (which would block other pill buttons)
  useEffect(() => {
    if (!slideCountOpen && !textDensityOpen && !modeDropdownOpen) return
    const handler = () => closeAllDropdowns()
    const timer = setTimeout(() => document.addEventListener('mousedown', handler), 0)
    return () => { clearTimeout(timer); document.removeEventListener('mousedown', handler) }
  }, [slideCountOpen, textDensityOpen, modeDropdownOpen])

  return (
    <div style={{ width: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
      {/* Pills row */}
      <div style={{ display: 'flex', gap: 8, alignItems: 'center', justifyContent: 'center', marginBottom: 16, flexWrap: 'nowrap', position: 'relative', zIndex: 151 }}>

        {/* 1. Create from scratch / selected agent flow + typeahead callout */}
        <div style={{ position: 'relative' }}>
          <AnimatePresence>
            {calloutVisible && (
              <div key="typeahead-callout-positioner" style={{ position: 'absolute', bottom: 'calc(100% + 8px)', left: '50%', transform: 'translateX(-50%)', zIndex: 30 }}>
                <motion.div
                  key="typeahead-callout"
                  initial={{ opacity: 0, y: 8, scale: 0.96 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 4, scale: 0.97, transition: { duration: 0.12 } }}
                  transition={{ type: 'spring', stiffness: 420, damping: 22 }}
                  style={{
                    background: 'white',
                    borderRadius: 20,
                    boxShadow: '0px 0px 0px 1px rgba(41,48,56,0.06), 0px 8px 16px rgba(41,48,56,0.08), 0px 24px 48px rgba(41,48,56,0.10)',
                    padding: '14px 14px 10px',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 8,
                    minWidth: 240,
                  }}
                >
                  {/* Downward tail */}
                  <div style={{ position: 'absolute', bottom: -11, left: '50%', transform: 'translateX(-50%)', width: 20, height: 13, pointerEvents: 'none' }}>
                    <svg width="20" height="13" viewBox="0 0 20 13" fill="none">
                      <path d="M0 0 C2 0 7 8 10 12 C13 8 17 0 20 0 Z" fill="white" />
                      <path d="M0 1 C2 1 7 8.5 10 12.5 C13 8.5 17 1 20 1" fill="none" stroke="rgba(41,48,56,0.08)" strokeWidth="1" />
                    </svg>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 8 }}>
                    <span style={{ fontSize: 16, fontWeight: 700, color: '#1a1a1a', lineHeight: 1.2, fontFamily: "'Garant', 'Google Sans', 'Plus Jakarta Sans', sans-serif" }}>
                      {calloutTitleRef.current}
                    </span>
                    <button
                      onClick={() => { setCalloutDismissed(true); calloutDismissedRef.current = true }}
                      style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', width: 24, height: 24, borderRadius: 6, border: 'none', background: 'none', cursor: 'pointer', color: '#888', flexShrink: 0 }}
                      onMouseEnter={e => e.currentTarget.style.background = '#F1F1F1'}
                      onMouseLeave={e => e.currentTarget.style.background = 'none'}
                    >
                      <X size={14} />
                    </button>
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                    {typeaheadResults.slice(0, 3).map(({ template: t }) => (
                      <MiniTemplateCard
                        key={t.id}
                        template={t}
                        selected={selectedTemplate?.id === t.id}
                        onClick={() => { setCalloutDismissed(true); calloutDismissedRef.current = true; onSuggestionSelect(t.id, t) }}
                      />
                    ))}
                  </div>
                </motion.div>
              </div>
            )}
          </AnimatePresence>
          <button
            onClick={() => setTemplateBrowserOpen(true)}
            style={{ display: 'flex', alignItems: 'center', gap: 8, height: 40, padding: '0 16px', borderRadius: 58, background: 'white', border: 'none', cursor: 'pointer', color: '#323232', fontSize: 14, fontWeight: 400, whiteSpace: 'nowrap', flexShrink: 0, boxShadow: '0px 0px 0px 1px rgba(41,48,56,0.06), 0px 2px 4px rgba(41,48,56,0.03), 0px 6px 12px rgba(41,48,56,0.03)', transition: 'box-shadow 0.15s' }}
            onMouseEnter={e => e.currentTarget.style.boxShadow = '0px 0px 0px 1px rgba(41,48,56,0.02), 0px 4px 8px 0px rgba(41,48,56,0.05), 0px 12px 24px 0px rgba(41,48,56,0.05)'}
            onMouseLeave={e => e.currentTarget.style.boxShadow = '0px 0px 0px 1px rgba(41,48,56,0.06), 0px 2px 4px rgba(41,48,56,0.03), 0px 6px 12px rgba(41,48,56,0.03)'}
          >
            {selectedTemplate ? (() => {
              const { color: morphColor, shapeIndex: morphShape } = getTemplateAppearance(selectedTemplate)
              return (
                <div style={{ width: 28, height: 28, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                  <CardMorphGuy color={morphColor} shapeIndex={morphShape} size={28} />
                </div>
              )
            })() : (
              <div style={{ width: 28, height: 28, borderRadius: 8, background: '#323232', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                {SPARKLE_SVG}
              </div>
            )}
            {selectedTemplate ? selectedTemplate.name : 'Create from scratch'}
          </button>
        </div>

        {/* 2. Theme */}
        <button
          onClick={() => setThemeDialogOpen(true)}
          style={{ display: 'flex', alignItems: 'center', gap: 8, height: 40, padding: '0 16px', borderRadius: 58, background: 'white', border: 'none', cursor: 'pointer', fontSize: 14, fontWeight: 400, color: '#323232', whiteSpace: 'nowrap', flexShrink: 0, boxShadow: '0px 0px 0px 1px rgba(41,48,56,0.06), 0px 2px 4px rgba(41,48,56,0.03), 0px 6px 12px rgba(41,48,56,0.03)', transition: 'box-shadow 0.15s' }}
          onMouseEnter={e => e.currentTarget.style.boxShadow = '0px 0px 0px 1px rgba(41,48,56,0.02), 0px 4px 8px 0px rgba(41,48,56,0.05), 0px 12px 24px 0px rgba(41,48,56,0.05)'}
          onMouseLeave={e => e.currentTarget.style.boxShadow = '0px 0px 0px 1px rgba(41,48,56,0.06), 0px 2px 4px rgba(41,48,56,0.03), 0px 6px 12px rgba(41,48,56,0.03)'}
        >
          Brand & Theme
          <img
            src={`/themes/${selectedThemeData?.folder || 'Minimalist'}/Slide1.jpeg`}
            alt={selectedThemeData?.name || 'Minimalist'}
            style={{ width: 32, height: 18, borderRadius: 4, border: '1px solid rgba(0,0,0,0.1)', objectFit: 'cover', flexShrink: 0 }}
          />
        </button>

        {/* 3. Slide count */}
        <div style={{ position: 'relative' }}>
          <button
            onClick={() => { setSlideCountOpen(v => !v); setTextDensityOpen(false); setModeDropdownOpen(false) }}
            style={{ display: 'flex', alignItems: 'center', gap: 16, height: 40, padding: '0 16px', borderRadius: 58, background: 'white', border: 'none', cursor: 'pointer', fontSize: 14, color: '#323232', whiteSpace: 'nowrap', flexShrink: 0, boxShadow: '0px 0px 0px 1px rgba(41,48,56,0.06), 0px 2px 4px rgba(41,48,56,0.03), 0px 6px 12px rgba(41,48,56,0.03)', transition: 'box-shadow 0.15s' }}
            onMouseEnter={e => e.currentTarget.style.boxShadow = '0px 0px 0px 1px rgba(41,48,56,0.02), 0px 4px 8px 0px rgba(41,48,56,0.05), 0px 12px 24px 0px rgba(41,48,56,0.05)'}
            onMouseLeave={e => e.currentTarget.style.boxShadow = '0px 0px 0px 1px rgba(41,48,56,0.06), 0px 2px 4px rgba(41,48,56,0.03), 0px 6px 12px rgba(41,48,56,0.03)'}
          >
            Slide count <span style={{ fontWeight: 600 }}>{slideCount}</span>
          </button>
          <AnimatePresence>
          {slideCountOpen && (
            <>
              {/* Caret — sibling to callout, centered on the button via wrapper */}
              <div style={{ position: 'absolute', bottom: 'calc(100% + 1px)', left: '50%', transform: 'translateX(-50%)', width: 12, height: 6, zIndex: 152, pointerEvents: 'none' }}>
                <svg width="12" height="6" viewBox="0 0 12 6" fill="none" style={{ display: 'block' }}>
                  <path d="M0 0 L6 6 L12 0" fill="#FAFAFA" stroke="rgba(0,0,0,0.08)" strokeWidth="1" strokeLinejoin="round" />
                  <path d="M0.5 0 L6 5.5 L11.5 0" fill="#FAFAFA" stroke="none" />
                </svg>
              </div>
              {/* Centering wrapper — plain div so Framer Motion transform doesn't conflict */}
              <div style={{ position: 'absolute', bottom: 'calc(100% + 6px)', left: '50%', transform: 'translateX(-50%)', zIndex: 150 }}>
                <motion.div
                  initial={{ opacity: 0, y: 4, scale: 0.97 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 4, scale: 0.97, transition: { duration: 0.1 } }}
                  transition={{ type: 'spring', stiffness: 420, damping: 22 }}
                  role="listbox"
                  aria-label="Number of slides"
                  style={{ background: '#FAFAFA', borderRadius: 12, boxShadow: '0px 0px 0px 1px rgba(41,48,56,0.02), 0px 4px 8px rgba(41,48,56,0.05), 0px 12px 24px rgba(41,48,56,0.05)', border: '1px solid rgba(0,0,0,0.06)', padding: '8px', minWidth: 200 }} onMouseDown={e => e.stopPropagation()}>
                  {['Auto', '5–10 slides', '10–20 slides', '20–30 slides'].map(opt => {
                    const isSelected = slideCount === opt
                    return (
                      <SlideCountOption
                        key={opt}
                        label={opt}
                        isSelected={isSelected}
                        onClick={() => { setSlideCount(opt); setSlideCountOpen(false) }}
                      />
                    )
                  })}
                </motion.div>
              </div>
            </>
          )}
          </AnimatePresence>
        </div>

        {/* 4. Text amount */}
        <div style={{ position: 'relative' }}>
          <button
            onClick={() => { setTextDensityOpen(v => !v); setSlideCountOpen(false); setModeDropdownOpen(false) }}
            style={{ display: 'flex', alignItems: 'center', gap: 16, height: 40, padding: '0 16px', borderRadius: 58, background: 'white', border: 'none', cursor: 'pointer', fontSize: 14, color: '#323232', whiteSpace: 'nowrap', flexShrink: 0, boxShadow: '0px 0px 0px 1px rgba(41,48,56,0.06), 0px 2px 4px rgba(41,48,56,0.03), 0px 6px 12px rgba(41,48,56,0.03)', transition: 'box-shadow 0.15s' }}
            onMouseEnter={e => e.currentTarget.style.boxShadow = '0px 0px 0px 1px rgba(41,48,56,0.02), 0px 4px 8px 0px rgba(41,48,56,0.05), 0px 12px 24px 0px rgba(41,48,56,0.05)'}
            onMouseLeave={e => e.currentTarget.style.boxShadow = '0px 0px 0px 1px rgba(41,48,56,0.06), 0px 2px 4px rgba(41,48,56,0.03), 0px 6px 12px rgba(41,48,56,0.03)'}
          >
            Text amount <span style={{ fontWeight: 600 }}>{textDensity}</span>
          </button>
          <AnimatePresence>
          {textDensityOpen && (
            <>
              {/* Caret — sibling to callout, centered on the button via wrapper */}
              <div style={{ position: 'absolute', bottom: 'calc(100% + 1px)', left: '50%', transform: 'translateX(-50%)', width: 12, height: 6, zIndex: 152, pointerEvents: 'none' }}>
                <svg width="12" height="6" viewBox="0 0 12 6" fill="none" style={{ display: 'block' }}>
                  <path d="M0 0 L6 6 L12 0" fill="#FAFAFA" stroke="rgba(0,0,0,0.08)" strokeWidth="1" strokeLinejoin="round" />
                  <path d="M0.5 0 L6 5.5 L11.5 0" fill="#FAFAFA" stroke="none" />
                </svg>
              </div>
              <motion.div
                initial={{ opacity: 0, y: 4, scale: 0.97 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 4, scale: 0.97, transition: { duration: 0.1 } }}
                transition={{ type: 'spring', stiffness: 420, damping: 22 }}
                role="listbox"
                aria-label="Text amount"
                style={{ position: 'absolute', bottom: 'calc(100% + 6px)', right: 0, background: '#FAFAFA', borderRadius: 16, boxShadow: '0px 0px 0px 1px rgba(41,48,56,0.02), 0px 4px 8px rgba(41,48,56,0.05), 0px 12px 24px rgba(41,48,56,0.05)', border: '1px solid rgba(0,0,0,0.06)', zIndex: 150, padding: 8, display: 'flex', gap: 6 }} onMouseDown={e => e.stopPropagation()}>
                {TEXT_DENSITY_OPTIONS.map(opt => (
                  <TextDensityCard
                    key={opt.id}
                    opt={opt}
                    isActive={textDensity === opt.label}
                    onClick={() => { setTextDensity(opt.label); setTextDensityOpen(false) }}
                  />
                ))}
              </motion.div>
            </>
          )}
          </AnimatePresence>
        </div>
      </div>

      <motion.div
        animate={{ scale: isInputActive ? 1.03 : 1 }}
        transition={{ type: 'spring', stiffness: 400, damping: 15, mass: 0.6 }}
        style={{ position: 'relative', zIndex: 100, width: '100%', maxWidth: 656 }}
      >
        <div
          style={{
            border: isInputActive ? '1px solid #3355F5' : '1px solid #d4d4d4',
            borderRadius: '18px', padding: '14px', background: 'white',
            boxShadow: isInputActive
              ? '0 0 0 1px rgba(41,48,56,0.02), 0 4px 8px 0 rgba(41,48,56,0.05), 0 12px 24px 0 rgba(41,48,56,0.05)'
              : '0 0 0 1px rgba(41,48,56,0.06), 0 2px 4px 0 rgba(41,48,56,0.03), 0 6px 12px 0 rgba(41,48,56,0.03)',
            transition: 'border-color 0.15s ease',
          }}
        >
          <textarea
            ref={inputRef}
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            onKeyDown={handleKeyDown}
            onFocus={() => {
              if (skipNextFocusOverlay.current) { skipNextFocusOverlay.current = false; return }
              handleInputFocus(); setIsInputActive(true)
            }}
            onBlur={() => { setIsInputActive(false); setIsSearchFocused(false) }}
            placeholder={selectedTemplate && !inputValue ? `Describe the ${selectedTemplate.name.toLowerCase()}...` : 'Describe the presentation...'}
            rows={3}
            style={{ width: '100%', resize: 'none', outline: 'none', border: 'none', fontSize: '14px', lineHeight: '20px', color: '#293038', background: 'transparent', fontFamily: 'inherit', display: 'block', marginBottom: 8 }}
          />

          {/* Bottom toolbar */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            {/* Left: + button + char count */}
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <button
                type="button"
                onClick={() => setUploadDialogOpen(true)}
                style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', width: 32, height: 32, borderRadius: 8, background: '#f0f0f0', border: 'none', cursor: 'pointer', color: '#888' }}
              >
                <Plus size={16} />
              </button>
              <span style={{ fontSize: 12, color: '#aaa' }}>{inputValue.length} / 4000</span>
            </div>

            {/* Right: AI effort + send */}
            <div style={{ display: 'flex', alignItems: 'center', gap: 24 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                <span style={{ fontSize: 14, color: '#737373', whiteSpace: 'nowrap', fontFamily: "'Open Sans', sans-serif" }}>AI effort</span>
                <div style={{ position: 'relative' }}>
                <button
                  onClick={() => { setModeDropdownOpen(v => !v); setSlideCountOpen(false); setTextDensityOpen(false) }}
                  onMouseDown={e => e.stopPropagation()}
                  aria-haspopup="listbox"
                  aria-expanded={modeDropdownOpen}
                  aria-label={`AI effort: ${mode}`}
                  style={{ display: 'flex', alignItems: 'center', gap: 6, background: 'none', border: 'none', cursor: 'pointer', padding: '0 8px', height: 28, borderRadius: 6, fontSize: 14, fontWeight: 600, color: '#464646', whiteSpace: 'nowrap', fontFamily: "'Open Sans', sans-serif" }}
                  onMouseEnter={e => e.currentTarget.style.background = 'rgba(27,27,27,0.05)'}
                  onMouseLeave={e => e.currentTarget.style.background = 'none'}
                >
                  {mode}
                  <svg aria-hidden="true" width="10" height="6" viewBox="0 0 10 6" fill="none"><path d="M1 1l4 4 4-4" stroke="#464646" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/></svg>
                </button>
                <AnimatePresence>
                {modeDropdownOpen && (
                  <>
                    <motion.div
                      initial={{ opacity: 0, y: -4, scale: 0.97 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: -4, scale: 0.97, transition: { duration: 0.1 } }}
                      transition={{ type: 'spring', stiffness: 420, damping: 22 }}
                      role="listbox"
                      aria-label="AI effort level"
                      style={{ position: 'absolute', top: 'calc(100% + 8px)', right: 0, background: '#F1F1F1', borderRadius: 16, boxShadow: '0px 0px 0px 1px rgba(41,48,56,0.02), 0px 4px 8px rgba(41,48,56,0.05), 0px 12px 24px rgba(41,48,56,0.05)', border: '1px solid rgba(0,0,0,0.06)', zIndex: 150, padding: 8, display: 'flex', gap: 6 }} onMouseDown={e => e.stopPropagation()}>
                      {/* Caret */}
                      <div aria-hidden="true" style={{ position: 'absolute', top: -5, right: 28, width: 12, height: 6 }}>
                        <svg width="12" height="6" viewBox="0 0 12 6" fill="none" style={{ display: 'block' }}>
                          <path d="M0 6 L6 0 L12 6" fill="#F1F1F1" stroke="rgba(0,0,0,0.08)" strokeWidth="1" strokeLinejoin="round" />
                          <path d="M0.5 6 L6 0.5 L11.5 6" fill="#F1F1F1" stroke="none" />
                        </svg>
                      </div>
                      {MODES.map(m => (
                        <AiEffortCard
                          key={m}
                          modeKey={m}
                          isActive={mode === m}
                          onClick={() => { setMode(m); setModeDropdownOpen(false) }}
                        />
                      ))}
                    </motion.div>
                  </>
                )}
                </AnimatePresence>
              </div>
              </div>
              <button
                onClick={handleSubmit}
                disabled={!inputValue.trim()}
                style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', width: 32, height: 32, borderRadius: 8, background: inputValue.trim() ? '#3355F5' : '#e8e8e8', border: 'none', cursor: inputValue.trim() ? 'pointer' : 'default', transition: 'background 0.15s ease' }}
              >
                <ArrowUpIcon size={12} color={inputValue.trim() ? 'white' : '#aaa'} />
              </button>
            </div>
          </div>
        </div>
      </motion.div>

      {/* Template browser dialog */}
      <AnimatePresence>
        {templateBrowserOpen && (
          <TemplateDialog
            onClose={() => setTemplateBrowserOpen(false)}
            onSelect={(id, t) => { onSuggestionSelect(id, t); setTemplateBrowserOpen(false); calloutDismissedRef.current = true; requestAnimationFrame(() => inputRef.current?.focus()) }}
            selectedOption={selectedOption}
          />
        )}
      </AnimatePresence>

      {/* Theme picker dialog */}
      <AnimatePresence>
        {themeDialogOpen && (
          <ThemePickerDialog
            selectedTheme={selectedTheme}
            onSelect={setSelectedTheme}
            onClose={() => setThemeDialogOpen(false)}
            initialState={protoDialogState}
          />
        )}
      </AnimatePresence>

      {/* Upload dialog — rendered here (top-level) to escape inner stacking contexts */}
      {uploadDialogOpen && <UploadContextDialog onClose={() => setUploadDialogOpen(false)} />}

      {/* Prototype state switcher — top-right, controls Brand & Theme dialog entry state */}
      {!themeDialogOpen && (
        <div style={{
          position: 'fixed', top: 16, right: 16, zIndex: 150,
          background: 'rgba(255,255,255,0.92)', backdropFilter: 'blur(8px)',
          border: '1.5px dashed #C8C8C8', borderRadius: 10,
          padding: '10px 14px', display: 'flex', flexDirection: 'column', gap: 6,
        }}>
          <span style={{ fontSize: 9, fontWeight: 700, color: '#ABABAB', letterSpacing: '0.8px', textTransform: 'uppercase', fontFamily: "'Open Sans', sans-serif" }}>
            Prototype
          </span>
          {[
            { value: 'work-email', label: 'Work email' },
            { value: 'no-url',     label: 'No URL' },
            { value: 'failed',     label: 'Scan failed' },
          ].map(opt => (
            <label key={opt.value} style={{ display: 'flex', alignItems: 'center', gap: 7, cursor: 'pointer' }}>
              <input
                type="radio"
                name="proto-dialog-state"
                checked={protoDialogState === opt.value}
                onChange={() => setProtoDialogState(opt.value)}
                style={{ margin: 0, accentColor: '#4A61ED', cursor: 'pointer' }}
              />
              <span style={{ fontSize: 12, color: '#555', fontFamily: "'Open Sans', sans-serif", userSelect: 'none' }}>
                {opt.label}
              </span>
            </label>
          ))}
        </div>
      )}

    </div>
  )
}

export function ModeThemeRow({ mode, setMode, selectedTheme, onThemeClick, style, disableHover = false, pillLayoutId = 'mode-pill-cards' }) {
  const [hoveredMode, setHoveredMode] = useState(null)
  const selectedThemeData = THEMES.find(t => t.id === selectedTheme)

  return (
    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, alignItems: 'start', ...style }}>
      {/* Speed selector */}
      <div className="flex flex-col items-center">
        <motion.div
          className="flex items-center"
          whileHover={disableHover ? {} : { scale: 1.025 }}
          transition={{ scale: { type: 'spring', stiffness: 400, damping: 15, mass: 0.6 } }}
          style={{ height: '40px', padding: '4px', width: '100%', borderRadius: '12px', background: '#F1F1F1', overflow: 'visible' }}
        >
          {MODES.map((m) => (
            <button
              key={m}
              onClick={() => setMode(m)}
              onMouseEnter={() => setHoveredMode(m)}
              onMouseLeave={() => setHoveredMode(null)}
              style={{
                position: 'relative', height: '32px', padding: '0 20px',
                flex: 1, borderRadius: '8px', fontSize: '14px', fontWeight: 500,
                color: mode === m ? 'white' : '#666',
                background: 'transparent', border: 'none', cursor: 'pointer',
                zIndex: 1, transition: 'color 0.15s ease',
              }}
            >
              {mode === m && (
                <motion.div
                  layoutId={pillLayoutId}
                  style={{ position: 'absolute', inset: 0, borderRadius: '8px', background: '#323232', zIndex: -1 }}
                  transition={{ type: 'spring', stiffness: 400, damping: 25, mass: 0.8 }}
                />
              )}
              <AnimatePresence>
                {!disableHover && hoveredMode === m && (
                  <span style={{ position: 'absolute', top: '100%', left: 0, right: 0, display: 'flex', justifyContent: 'center', marginTop: 10, pointerEvents: 'none' }}>
                    <motion.span
                      initial={{ opacity: 0, y: -8 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -8, transition: { duration: 0.1 } }}
                      transition={{ type: 'spring', stiffness: 400, damping: 20, mass: 0.6 }}
                      style={{ fontSize: '12px', color: '#1f2937', whiteSpace: 'nowrap' }}
                    >
                      {MODE_TOOLTIPS[m]}
                    </motion.span>
                  </span>
                )}
              </AnimatePresence>
              {m}
            </button>
          ))}
        </motion.div>
      </div>

      {/* Theme indicator */}
      <div className="flex flex-col">
        <motion.div
          className="flex items-center"
          onClick={onThemeClick}
          style={{ position: 'relative', height: '40px', padding: '4px 12px', borderRadius: '12px', background: '#F1F1F1', cursor: 'pointer', justifyContent: 'space-between', width: '100%' }}
        >
          <span style={{ fontSize: '14px', fontWeight: 700, color: '#464646', whiteSpace: 'nowrap' }}>Brand & Theme</span>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginLeft: 'auto' }}>
            <span style={{ fontSize: '14px', color: '#1f2937', whiteSpace: 'nowrap' }}>{selectedThemeData?.name || 'Minimalist'}</span>
            <img
              src={`/themes/${selectedThemeData?.folder || 'Minimalist'}/Slide1.jpeg`}
              alt={selectedThemeData?.name || 'Minimalist'}
              style={{ width: 36, height: 20, borderRadius: 4, border: '1px solid #d1d5db', objectFit: 'cover', flexShrink: 0 }}
            />
          </div>
        </motion.div>
      </div>
    </div>
  )
}

function SelectionInputBar({
  contentOffset, selectedDrawerTemplate, selectedOption, selectedTemplate,
  inputValue, setInputValue, handleSubmit,
  isProcessing, isThinking, isChatProcessing, processingStatus, processingSteps,
  chatMessages, setChatMessages,
  isInputActive, setIsInputActive,
  isSearchFocused, setIsSearchFocused,
  handleInputFocus, handleKeyDown,
  showTypeahead, showSuggestionsLayout,
  typeaheadResults, highlightedIndex,
  handleSuggestionSelect, handleSuggestionClick, handleTemplateClick,
  setSelectedOption, setSelectedTemplateLocal,
  highlightSubmit,
  processingError, handleRetry,
  submittedSelection,
  inlineQuestionsVisible, inlineQuestionsLoading,
  fieldHighlights, questionsReadyIndex,
  chatForceExpand, chatForceCollapse, onChatExpandedChange,
  mode, setMode,
  selectedTheme,
  chatCollapsed, onExpandChat,
}) {
  const { documentType } = useDocument()
  const drawerOpen = selectedDrawerTemplate
  const isFixed = false
  const docLabel = documentType || null

  return (
    <motion.div
      className="flex justify-center px-8"
      style={{
        pointerEvents: 'auto',
        marginBottom: 0,
        position: isFixed ? 'fixed' : undefined,
        top: isFixed ? 80 : 'auto',
        bottom: isFixed ? 24 : 'auto',
        left: isFixed ? contentOffset : 'auto',
        right: isFixed ? 0 : 'auto',
        zIndex: isFixed ? 40 : 'auto',
        display: isFixed ? 'flex' : undefined,
        justifyContent: isFixed ? 'center' : undefined,
        paddingLeft: isFixed ? 32 : undefined,
        paddingRight: isFixed ? 32 : undefined,
      }}
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ type: 'spring', stiffness: 260, damping: 20, delay: 0.2 }}
    >
      <div
        className="w-full max-w-[752px] flex flex-col"
        style={{
          height: isFixed ? '100%' : undefined,
        }}
      >
        <div style={{ display: 'flex', flexDirection: 'column', flex: isFixed ? 1 : undefined, minHeight: 0 }}>
          {processingError ? (
            <div>
              <div className="p-4">
                <div className="flex items-start gap-3 rounded-lg border border-red-200 bg-red-50 px-4 py-3">
                  <div className="flex-1">
                    <p className="text-sm font-medium text-red-800">
                      {processingError.type === 'timeout' ? 'Request timed out' : 'Something went wrong'}
                    </p>
                    <p className="text-sm text-red-600 mt-0.5">
                      {processingError.message}
                    </p>
                  </div>
                  <button
                    onClick={handleRetry}
                    className="shrink-0 px-3 py-1.5 text-sm font-medium text-red-700 bg-white border border-red-300 rounded-md hover:bg-red-50 transition-colors"
                  >
                    Try again
                  </button>
                </div>
              </div>
            </div>
          ) : (isProcessing && !isThinking) ? (
            <Slot
              name="chat-card"
              parent="selection-input"
              variants={chatCardVariants}
              fillHeight={isFixed}
              messages={chatMessages}
              inputValue={inputValue}
              onInputChange={setInputValue}
              onSubmit={handleSubmit}
              isProcessing={true}
              processingStatus={docLabel ? `Setting up your ${docLabel}...` : 'Setting things up...'}
              processingSteps={processingSteps}
              title={docLabel ? `Setting up your ${docLabel}...` : 'Setting things up...'}

              onInputFocus={() => { handleInputFocus(); setIsInputActive(true); }}
              onInputBlur={() => setIsInputActive(false)}
              inputActive={false}
            />
          ) : (
            <SimpleInputWithSpeed
              inputValue={inputValue}
              setInputValue={setInputValue}
              handleSubmit={handleSubmit}
              handleKeyDown={handleKeyDown}
              handleInputFocus={handleInputFocus}
              isInputActive={isInputActive}
              setIsInputActive={setIsInputActive}
              setIsSearchFocused={setIsSearchFocused}
              mode={mode}
              setMode={setMode}
              selectedTheme={selectedTheme}
              typeaheadResults={typeaheadResults}
              selectedOption={selectedOption}
              selectedTemplate={selectedTemplate}
              onSuggestionSelect={handleSuggestionSelect}
            />
          )}
        </div>
      </div>
    </motion.div>
  )
}

const selectionInputVariants = [SelectionInputBar]

export default StepSelection
