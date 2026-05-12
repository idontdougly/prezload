import { createContext, useContext, useReducer, useCallback, useEffect, useRef, useState } from 'react'

// Draft persistence
const DRAFT_KEY = 'templafy_draft'
const PERSISTED_FIELDS = [
  'stage', 'step3Variant', 'selectedTemplate', 'inputValue',
  'questions', 'answers', 'chatMessages', 'chatPanelState', 'outline',
  'documentType', 'documentTitle',
]

// Workflow stages - new 5-step flow
export const STAGES = {
  // Step 1: Document Type Selection
  SELECTION: 'SELECTION',
  // Step 2: Chat clarification
  CHAT: 'CHAT',
  // Step 3: Outline View
  OUTLINE: 'OUTLINE',
  // Step 4: Document Creation
  CREATING: 'CREATING',
  // Profile & Settings view
  PROFILE: 'PROFILE',
  // Legacy stages for backwards compatibility
  LANDING: 'SELECTION',
  EDITOR: 'OUTLINE',
  PREVIEW: 'CREATING',
}

// Step 3 variants
export const QUESTION_VARIANTS = {
  TEMPLATE: 'template',      // 3a: Opens template directly
  PREDEFINED: 'predefined',  // 3b: Predefined questions
  AI: 'ai',                  // 3c: AI-generated questions
}

// Default slide sections (source of truth for the outline grid)
export const DEFAULT_SLIDE_SECTIONS = [
  {
    title: 'Introduction',
    summary: 'Sets the scene for the presentation — what this is about, why it matters now, and what the audience should take away. Emphasis on framing the opportunity or challenge clearly before diving into detail.',
    slides: [
      { title: 'Overview and Objectives', variant: 0, slideIndex: 1, description: '' },
      { title: 'Agenda', variant: 1, slideIndex: 2, description: '' },
      { title: 'Key Context and Background', variant: 2, slideIndex: 3, description: '' },
    ],
  },
  {
    title: 'Background & Context',
    summary: 'Grounds the audience in the current landscape — market conditions, competitive dynamics, and the key forces shaping the situation. Emphasises the factors that make this moment significant and set up the strategic rationale.',
    slides: [
      { title: 'Market Landscape', variant: 3, slideIndex: 4, description: '' },
      { title: 'Current State Analysis', variant: 1, slideIndex: 5, description: '' },
      { title: 'Industry Trends and Drivers', variant: 4, slideIndex: 6, description: '' },
    ],
  },
  {
    title: 'Strategy & Approach',
    summary: 'Presents the recommended path forward — the strategic framework, the core pillars underpinning it, and how it will be executed. Emphasis on clarity of logic and confidence in the plan.',
    slides: [
      { title: 'Strategic Framework', variant: 2, slideIndex: 7, description: '' },
      { title: 'Core Pillars', variant: 5, slideIndex: 8, description: '' },
      { title: 'Implementation Roadmap', variant: 3, slideIndex: 9, description: '' },
    ],
  },
  {
    title: 'Results & Impact',
    summary: 'Demonstrates the value delivered or projected — through metrics, dashboards, and comparative data. Emphasis on tangible outcomes and making the impact feel concrete and credible.',
    slides: [
      { title: 'Key Performance Metrics', variant: 1, slideIndex: 10, description: '' },
      { title: 'Impact Dashboard', variant: 4, slideIndex: 11, description: '' },
      { title: 'Comparative Analysis', variant: 2, slideIndex: 12, description: '' },
    ],
  },
  {
    title: 'Next Steps & Close',
    summary: 'Closes with clear direction — who does what and by when. Emphasis on leaving the audience with a sense of momentum and a shared understanding of ownership.',
    slides: [
      { title: 'Action Items and Owners', variant: 0, slideIndex: 13, description: '' },
      { title: 'Timeline and Milestones', variant: 3, slideIndex: 14, description: '' },
    ],
  },
]

// Action types
const ACTIONS = {
  SET_STAGE: 'SET_STAGE',
  SET_INPUT: 'SET_INPUT',
  SET_TEMPLATE: 'SET_TEMPLATE',
  SET_AI_CREATE: 'SET_AI_CREATE',
  SET_QUESTION_VARIANT: 'SET_QUESTION_VARIANT',
  SET_QUESTIONS: 'SET_QUESTIONS',
  SET_ANSWER: 'SET_ANSWER',
  ADD_CHAT_MESSAGE: 'ADD_CHAT_MESSAGE',
  SET_CHAT_MESSAGES: 'SET_CHAT_MESSAGES',
  CLEAR_CHAT: 'CLEAR_CHAT',
  SET_CHAT_PANEL_STATE: 'SET_CHAT_PANEL_STATE',
  SET_OUTLINE: 'SET_OUTLINE',
  UPDATE_OUTLINE_SECTION: 'UPDATE_OUTLINE_SECTION',
  REORDER_OUTLINE: 'REORDER_OUTLINE',
  ADD_OUTLINE_SECTION: 'ADD_OUTLINE_SECTION',
  REMOVE_OUTLINE_SECTION: 'REMOVE_OUTLINE_SECTION',
  SET_DOCUMENT_STRUCTURE: 'SET_DOCUMENT_STRUCTURE',
  UPDATE_FIELD: 'UPDATE_FIELD',
  SET_FIELD_INFERRED: 'SET_FIELD_INFERRED',
  SET_LOADING: 'SET_LOADING',
  SET_API_KEY: 'SET_API_KEY',
  SET_EXPANDED_SECTIONS: 'SET_EXPANDED_SECTIONS',
  TOGGLE_SECTION: 'TOGGLE_SECTION',
  SET_ACTIVE_MODE: 'SET_ACTIVE_MODE',
  SET_PROCESSING: 'SET_PROCESSING',
  SET_DOCUMENT_TITLE: 'SET_DOCUMENT_TITLE',
  SET_DOCUMENT_TYPE: 'SET_DOCUMENT_TYPE',
  RESET_FLOW: 'RESET_FLOW',
  UPDATE_SLIDE: 'UPDATE_SLIDE',
}

// Initial state
const initialState = {
  // Workflow
  currentStep: 1,
  stage: STAGES.OUTLINE,
  step3Variant: null, // 'template' | 'predefined' | 'ai'
  activeMode: 'create',
  resetCount: 0,

  // Step 1: Selection
  searchQuery: '',
  inputValue: '',
  selectedTemplate: null,
  aiCreateEnabled: true, // "Create using AI" is checked by default
  userDescription: '',

  // Step 3: Questions
  questions: [],
  answers: {},
  chatMessages: [],
  chatPanelState: {
    questionsVisible: false,
    fieldHighlights: {},
    questionsSplitIndex: null,
  },
  isProcessing: false,

  // Step 4: Outline
  outline: [],
  slideSections: DEFAULT_SLIDE_SECTIONS,

  // Document metadata
  documentTitle: 'Q3 Business Review',
  documentType: 'Presentation',

  // Legacy document structure (for backwards compat)
  documentStructure: null,
  fieldValues: {},
  inferredFields: new Set(),
  expandedSections: new Set(),

  // API
  apiKey: import.meta.env.VITE_CLAUDE_API_KEY || '',
  isLoading: false,
}

// Reducer
function documentReducer(state, action) {
  switch (action.type) {
    case ACTIONS.SET_STAGE:
      // Map stage to step number
      const stageToStep = {
        [STAGES.SELECTION]: 1,
        [STAGES.CHAT]: 2,
        [STAGES.OUTLINE]: 3,
        [STAGES.CREATING]: 4,
      }
      return {
        ...state,
        stage: action.payload,
        currentStep: stageToStep[action.payload] || state.currentStep
      }

    case ACTIONS.SET_INPUT:
      return {
        ...state,
        inputValue: action.payload,
        searchQuery: action.payload,
        userDescription: action.payload
      }

    case ACTIONS.SET_TEMPLATE:
      return {
        ...state,
        selectedTemplate: action.payload,
        aiCreateEnabled: action.payload ? false : state.aiCreateEnabled,
        documentType: action.payload?.name || state.documentType,
        chatMessages: [],
        answers: {},
      }

    case ACTIONS.SET_AI_CREATE:
      return {
        ...state,
        aiCreateEnabled: action.payload,
        selectedTemplate: action.payload ? null : state.selectedTemplate,
        ...(action.payload ? { chatMessages: [], answers: {} } : {}),
      }

    case ACTIONS.SET_QUESTION_VARIANT:
      return { ...state, step3Variant: action.payload }

    case ACTIONS.SET_QUESTIONS:
      return { ...state, questions: action.payload }

    case ACTIONS.SET_ANSWER:
      return {
        ...state,
        answers: {
          ...state.answers,
          [action.payload.questionId]: action.payload.value
        }
      }

    case ACTIONS.ADD_CHAT_MESSAGE:
      return {
        ...state,
        chatMessages: [...state.chatMessages, action.payload]
      }

    case ACTIONS.SET_CHAT_MESSAGES:
      return {
        ...state,
        chatMessages: typeof action.payload === 'function'
          ? action.payload(state.chatMessages)
          : action.payload,
      }

    case ACTIONS.CLEAR_CHAT:
      return { ...state, chatMessages: [] }

    case ACTIONS.SET_CHAT_PANEL_STATE:
      return { ...state, chatPanelState: { ...state.chatPanelState, ...action.payload } }

    case ACTIONS.SET_OUTLINE:
      return { ...state, outline: action.payload }

    case ACTIONS.UPDATE_OUTLINE_SECTION:
      return {
        ...state,
        outline: state.outline.map(section =>
          section.id === action.payload.id
            ? { ...section, ...action.payload.updates }
            : section
        )
      }

    case ACTIONS.REORDER_OUTLINE:
      const { fromIndex, toIndex } = action.payload
      const newOutline = [...state.outline]
      const [removed] = newOutline.splice(fromIndex, 1)
      newOutline.splice(toIndex, 0, removed)
      // Update order numbers
      return {
        ...state,
        outline: newOutline.map((section, idx) => ({ ...section, order: idx + 1 }))
      }

    case ACTIONS.ADD_OUTLINE_SECTION:
      const newSection = {
        id: `section-${Date.now()}`,
        name: action.payload.name || 'New Section',
        description: action.payload.description || '',
        layout: null,
        order: state.outline.length + 1
      }
      return { ...state, outline: [...state.outline, newSection] }

    case ACTIONS.REMOVE_OUTLINE_SECTION:
      return {
        ...state,
        outline: state.outline
          .filter(s => s.id !== action.payload)
          .map((s, idx) => ({ ...s, order: idx + 1 }))
      }

    case ACTIONS.SET_DOCUMENT_STRUCTURE:
      const sectionIds = action.payload?.sections?.map(s => s.id) || []
      return {
        ...state,
        documentStructure: action.payload,
        expandedSections: new Set(sectionIds),
        fieldValues: {},
        inferredFields: new Set(),
      }

    case ACTIONS.UPDATE_FIELD:
      return {
        ...state,
        fieldValues: {
          ...state.fieldValues,
          [action.payload.fieldId]: action.payload.value
        }
      }

    case ACTIONS.SET_FIELD_INFERRED:
      const newInferred = new Set(state.inferredFields)
      if (action.payload.inferred) {
        newInferred.add(action.payload.fieldId)
      } else {
        newInferred.delete(action.payload.fieldId)
      }
      return { ...state, inferredFields: newInferred }

    case ACTIONS.SET_LOADING:
      return { ...state, isLoading: action.payload }

    case ACTIONS.SET_PROCESSING:
      return { ...state, isProcessing: action.payload }

    case ACTIONS.SET_API_KEY:
      return { ...state, apiKey: action.payload }

    case ACTIONS.SET_EXPANDED_SECTIONS:
      return { ...state, expandedSections: new Set(action.payload) }

    case ACTIONS.TOGGLE_SECTION:
      const expanded = new Set(state.expandedSections)
      if (expanded.has(action.payload)) {
        expanded.delete(action.payload)
      } else {
        expanded.add(action.payload)
      }
      return { ...state, expandedSections: expanded }

    case ACTIONS.SET_ACTIVE_MODE:
      return { ...state, activeMode: action.payload }

    case ACTIONS.SET_DOCUMENT_TITLE:
      return { ...state, documentTitle: action.payload }

    case ACTIONS.SET_DOCUMENT_TYPE:
      return { ...state, documentType: action.payload }

    case ACTIONS.UPDATE_SLIDE: {
      const { sectionIndex, slideIndex: sIdx, updates } = action.payload
      return {
        ...state,
        slideSections: state.slideSections.map((section, si) =>
          si === sectionIndex
            ? { ...section, slides: section.slides.map((slide, sj) => sj === sIdx ? { ...slide, ...updates } : slide) }
            : section
        ),
      }
    }

    case ACTIONS.RESET_FLOW:
      localStorage.removeItem(DRAFT_KEY)
      return {
        ...initialState,
        apiKey: state.apiKey, // Preserve API key
        resetCount: state.resetCount + 1,
      }

    default:
      return state
  }
}

// Context
const DocumentContext = createContext(null)

// Provider component
export function DocumentProvider({ children }) {
  // Load saved draft from localStorage
  const restoredRef = useRef(false)
  const [restoredFromDraft, setRestoredFromDraft] = useState(false)

  const getInitialState = () => {
    try {
      const saved = localStorage.getItem(DRAFT_KEY)
      if (saved) {
        const parsed = JSON.parse(saved)
        const merged = { ...initialState }
        for (const field of PERSISTED_FIELDS) {
          if (parsed[field] !== undefined) {
            merged[field] = parsed[field]
          }
        }
        // Never restore processing or loading state
        merged.isProcessing = false
        merged.isLoading = false
        // Always start on the outline step
        merged.stage = STAGES.OUTLINE
        restoredRef.current = true
        return merged
      }
    } catch {
      // Ignore parse errors
    }
    return initialState
  }

  const [state, dispatch] = useReducer(documentReducer, null, getInitialState)

  // Set hasDraft after initial render
  useEffect(() => {
    if (restoredRef.current) {
      setRestoredFromDraft(true)
    }
  }, [])

  // Persist draft to localStorage on state changes
  useEffect(() => {
    try {
      const draft = {}
      for (const field of PERSISTED_FIELDS) {
        draft[field] = state[field]
      }
      localStorage.setItem(DRAFT_KEY, JSON.stringify(draft))
    } catch {
      // Ignore quota errors
    }
  }, [
    state.stage, state.step3Variant, state.selectedTemplate, state.inputValue,
    state.questions, state.answers, state.chatMessages, state.chatPanelState, state.outline,
    state.documentType, state.documentTitle,
  ])

  // Navigation actions
  const setStage = useCallback((stage) => {
    dispatch({ type: ACTIONS.SET_STAGE, payload: stage })
  }, [])

  const goToStep = useCallback((step) => {
    const stepToStage = {
      1: STAGES.SELECTION,
      2: STAGES.CHAT,
      3: STAGES.OUTLINE,
      4: STAGES.CREATING,
    }
    dispatch({ type: ACTIONS.SET_STAGE, payload: stepToStage[step] })
  }, [])

  // Step 1 actions
  const setInput = useCallback((value) => {
    dispatch({ type: ACTIONS.SET_INPUT, payload: value })
  }, [])

  const setTemplate = useCallback((template) => {
    dispatch({ type: ACTIONS.SET_TEMPLATE, payload: template })
  }, [])

  const setAiCreate = useCallback((enabled) => {
    dispatch({ type: ACTIONS.SET_AI_CREATE, payload: enabled })
  }, [])

  // Step 2/3 actions
  const setQuestionVariant = useCallback((variant) => {
    dispatch({ type: ACTIONS.SET_QUESTION_VARIANT, payload: variant })
  }, [])

  const setQuestions = useCallback((questions) => {
    dispatch({ type: ACTIONS.SET_QUESTIONS, payload: questions })
  }, [])

  const setAnswer = useCallback((questionId, value) => {
    dispatch({ type: ACTIONS.SET_ANSWER, payload: { questionId, value } })
  }, [])

  // Chat actions
  const addChatMessage = useCallback((message) => {
    dispatch({ type: ACTIONS.ADD_CHAT_MESSAGE, payload: message })
  }, [])

  const setChatMessages = useCallback((messages) => {
    dispatch({ type: ACTIONS.SET_CHAT_MESSAGES, payload: messages })
  }, [])

  const clearChat = useCallback(() => {
    dispatch({ type: ACTIONS.CLEAR_CHAT })
  }, [])

  const setChatPanelState = useCallback((panelState) => {
    dispatch({ type: ACTIONS.SET_CHAT_PANEL_STATE, payload: panelState })
  }, [])

  // Step 4: Outline actions
  const setOutline = useCallback((outline) => {
    dispatch({ type: ACTIONS.SET_OUTLINE, payload: outline })
  }, [])

  const updateOutlineSection = useCallback((id, updates) => {
    dispatch({ type: ACTIONS.UPDATE_OUTLINE_SECTION, payload: { id, updates } })
  }, [])

  const reorderOutline = useCallback((fromIndex, toIndex) => {
    dispatch({ type: ACTIONS.REORDER_OUTLINE, payload: { fromIndex, toIndex } })
  }, [])

  const addOutlineSection = useCallback((name, description) => {
    dispatch({ type: ACTIONS.ADD_OUTLINE_SECTION, payload: { name, description } })
  }, [])

  const removeOutlineSection = useCallback((id) => {
    dispatch({ type: ACTIONS.REMOVE_OUTLINE_SECTION, payload: id })
  }, [])

  const updateSlide = useCallback((sectionIndex, slideIndex, updates) => {
    dispatch({ type: ACTIONS.UPDATE_SLIDE, payload: { sectionIndex, slideIndex, updates } })
  }, [])

  const [selectedSlide, setSelectedSlide] = useState(null) // { sectionIndex, slideIndex, globalIndex }

  // Document actions
  const setDocumentStructure = useCallback((structure) => {
    dispatch({ type: ACTIONS.SET_DOCUMENT_STRUCTURE, payload: structure })
  }, [])

  const updateField = useCallback((fieldId, value) => {
    dispatch({ type: ACTIONS.UPDATE_FIELD, payload: { fieldId, value } })
  }, [])

  const setFieldInferred = useCallback((fieldId, inferred) => {
    dispatch({ type: ACTIONS.SET_FIELD_INFERRED, payload: { fieldId, inferred } })
  }, [])

  const setDocumentTitle = useCallback((title) => {
    dispatch({ type: ACTIONS.SET_DOCUMENT_TITLE, payload: title })
  }, [])

  const setDocumentType = useCallback((type) => {
    const capitalized = type ? type.charAt(0).toUpperCase() + type.slice(1) : type
    dispatch({ type: ACTIONS.SET_DOCUMENT_TYPE, payload: capitalized })
  }, [])

  // Utility actions
  const setLoading = useCallback((loading) => {
    dispatch({ type: ACTIONS.SET_LOADING, payload: loading })
  }, [])

  const setProcessing = useCallback((processing) => {
    dispatch({ type: ACTIONS.SET_PROCESSING, payload: processing })
  }, [])

  const setApiKey = useCallback((key) => {
    dispatch({ type: ACTIONS.SET_API_KEY, payload: key })
  }, [])

  const toggleSection = useCallback((sectionId) => {
    dispatch({ type: ACTIONS.TOGGLE_SECTION, payload: sectionId })
  }, [])

  const setActiveMode = useCallback((mode) => {
    dispatch({ type: ACTIONS.SET_ACTIVE_MODE, payload: mode })
  }, [])

  const resetFlow = useCallback(() => {
    window.location.reload()
  }, [])

  // Batch update fields from AI extraction
  const updateFieldsFromExtraction = useCallback((extractions) => {
    Object.entries(extractions).forEach(([fieldId, data]) => {
      if (data.value) {
        dispatch({ type: ACTIONS.UPDATE_FIELD, payload: { fieldId, value: data.value } })
        dispatch({ type: ACTIONS.SET_FIELD_INFERRED, payload: { fieldId, inferred: true } })
      }
    })
  }, [])

  // Calculate completion percentage
  const getCompletionPercentage = useCallback(() => {
    if (!state.documentStructure) return 0

    const allFields = state.documentStructure.sections.flatMap(s => s.fields)
    const requiredFields = allFields.filter(f => f.required)

    if (requiredFields.length === 0) return 100

    const filledRequired = requiredFields.filter(f =>
      state.fieldValues[f.id] && state.fieldValues[f.id].trim() !== ''
    )

    return Math.round((filledRequired.length / requiredFields.length) * 100)
  }, [state.documentStructure, state.fieldValues])

  // Get questions completion
  const getQuestionsCompletion = useCallback(() => {
    if (state.questions.length === 0) return 0
    const answered = Object.keys(state.answers).filter(k => state.answers[k]).length
    return Math.round((answered / state.questions.length) * 100)
  }, [state.questions, state.answers])

  const [selectedTheme, setSelectedTheme] = useState(() => {
    try { return localStorage.getItem('templafy_theme') || 'minimalist' } catch { return 'minimalist' }
  })

  useEffect(() => {
    try { localStorage.setItem('templafy_theme', selectedTheme) } catch {}
  }, [selectedTheme])
  const [planSpeed, setPlanSpeed] = useState('Balanced')
  const [outlineMode, setOutlineMode] = useState('complete')
  const [planChatOpen, setPlanChatOpen] = useState(false) // 'loading' | 'layouts' | 'complete'
  const startFinalizingRef = useRef(null) // StepOutline registers its handleStartFinalizing here
  const autoFinalizeRef = useRef(false) // Set true when "Plan and create in one go" is chosen

  // Progress state exposed to layout-level progress indicator
  const [progressInfo, setProgressInfo] = useState({
    step: 1,
    totalSteps: 5,
    stepTitle: 'Refine request',
    agentName: '',
    statusText: '',
    progress: 0,
    loading: false,
    complete: false,
  })

  const hasDraft = restoredFromDraft

  const value = {
    ...state,
    hasDraft,
    selectedTheme,
    setSelectedTheme,
    planSpeed,
    setPlanSpeed,
    outlineMode,
    setOutlineMode,
    planChatOpen,
    setPlanChatOpen,
    startFinalizingRef,
    autoFinalizeRef,
    // Progress UI
    progressInfo,
    setProgressInfo,
    // Navigation
    setStage,
    goToStep,
    // Step 1
    setInput,
    setTemplate,
    setAiCreate,
    // Step 2/3
    setQuestionVariant,
    setQuestions,
    setAnswer,
    // Chat
    addChatMessage,
    setChatMessages,
    clearChat,
    setChatPanelState,
    // Step 4
    setOutline,
    updateOutlineSection,
    reorderOutline,
    addOutlineSection,
    removeOutlineSection,
    updateSlide,
    selectedSlide,
    setSelectedSlide,
    // Document
    setDocumentStructure,
    updateField,
    setFieldInferred,
    setDocumentTitle,
    setDocumentType,
    // Utility
    setLoading,
    setProcessing,
    setApiKey,
    toggleSection,
    setActiveMode,
    resetFlow,
    updateFieldsFromExtraction,
    getCompletionPercentage,
    getQuestionsCompletion,
  }

  return (
    <DocumentContext.Provider value={value}>
      {children}
    </DocumentContext.Provider>
  )
}

// Hook
export function useDocument() {
  const context = useContext(DocumentContext)
  if (!context) {
    throw new Error('useDocument must be used within a DocumentProvider')
  }
  return context
}

export default DocumentContext
