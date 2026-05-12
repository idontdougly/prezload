import { useState, useRef, useEffect, useCallback } from 'react'
import { motion, AnimatePresence, usePresence } from 'framer-motion'
import { Plus, Square, X } from 'lucide-react'
import { ChevronRightIcon, ChevronLeftIcon } from '../../icons/ChevronIcons'
import { ArrowUpIcon } from '../../icons/ArrowUpIcon'
import { CheckIcon } from '../../icons/CheckIcon'
import { useDocument, STAGES } from '../../../contexts/DocumentContext'
import { AppSidebar } from '../../layout/AppSidebar'
import { InlineQuestionForm } from '../../shared/InlineQuestionForm'
import { processSelection, TEMPLATE_CONTEXT_PROMPTS, TEMPLATE_CONTEXT_FALLBACK } from './processingHelpers'
import { classifyIntent, isInitialized } from '../../../services/gemini'
import { ConfirmDialog } from '../../shared/ConfirmDialog'
import { CardMorphGuy } from '../../landing/CardMorphGuy'
import { getTemplateAppearance } from '../../../utils/morphShapes'
import { TemplateDialog, ThemePickerDialog, SlideCountDialog, TextDensityDialog, SPARKLE_SVG, MODES, AiEffortCard, AiEffortDialog } from './StepSelection'
import { MiniTemplateCard } from '../../shared/MiniTemplateCard'
import { THEMES } from '../../shared/ThemeDrawer'
import { useTemplateSearch } from '../../../hooks/useTemplateSearch'
import { templates } from '../../../utils/documentTemplates'

// ── FinalConfirmCard ──────────────────────────────────────────────────────────
function FinalConfirmCard({ onShowPlan, onSkipToPlan, onMoreToAdd, onBackToQuestions, showBackToQuestions = true }) {
  const [hoveredIdx, setHoveredIdx] = useState(null)
  const [pendingIdx, setPendingIdx] = useState(null)

  const handleOpt = (idx, cb) => {
    if (pendingIdx !== null) return
    setPendingIdx(idx)
    setTimeout(() => cb(), 240)
  }

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === '1') { e.preventDefault(); handleOpt(0, onShowPlan) }
      if (e.key === '2') { e.preventDefault(); handleOpt(1, onSkipToPlan) }
      if (showBackToQuestions) {
        if (e.key === '3') { e.preventDefault(); handleOpt(2, onBackToQuestions) }
        if (e.key === '4') { e.preventDefault(); handleOpt(3, onMoreToAdd) }
      } else {
        if (e.key === '3') { e.preventDefault(); handleOpt(2, onMoreToAdd) }
      }
    }
    document.addEventListener('keydown', handleKeyDown)
    return () => document.removeEventListener('keydown', handleKeyDown)
  }, [onShowPlan, onSkipToPlan, onMoreToAdd, onBackToQuestions, showBackToQuestions, pendingIdx])

  const optionRow = (idx, label, cb) => (
    <div
      style={{
        display: 'flex', alignItems: 'center', gap: 12,
        padding: '13px 8px',
        background: hoveredIdx === idx ? '#F1F1F1' : 'transparent',
        borderRadius: 10,
        cursor: 'pointer', transition: 'background 0.15s ease',
        margin: '0 8px',
      }}
      onClick={() => handleOpt(idx, cb)}
      onMouseEnter={() => setHoveredIdx(idx)}
      onMouseLeave={() => setHoveredIdx(null)}
    >
      <div style={{
        width: 26, height: 26, borderRadius: 13, flexShrink: 0,
        background: pendingIdx === idx ? '#3355F5' : hoveredIdx === idx ? 'white' : '#F1F1F1',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        fontSize: 12, fontWeight: 500, color: pendingIdx === idx ? 'white' : '#555',
        transition: 'background 0.15s ease',
      }}>{pendingIdx === idx ? <CheckIcon size={13} /> : idx + 1}</div>
      <span style={{ flex: 1, fontSize: 14, color: '#1a1a1a', lineHeight: '20px', fontWeight: pendingIdx === idx ? 600 : 400 }}>{label}</span>
    </div>
  )

  return (
    <div>
      <div style={{ background: 'white', borderRadius: 12, border: '1px solid rgba(0,0,0,0.08)', overflow: 'hidden', boxShadow: '0 2px 12px rgba(0,0,0,0.07)' }}>

        {/* Header */}
        <div style={{ padding: '14px 16px', borderBottom: '1px solid #f0f0f0' }}>
          <span style={{ fontSize: 16, fontWeight: 600, color: '#1a1a1a', lineHeight: '22px', fontFamily: 'Garant, "Google Sans", "Plus Jakarta Sans", sans-serif' }}>Ready to proceed?</span>
        </div>

        <div style={{ padding: '8px 0' }}>
          {optionRow(0, 'Review the plan and layouts', onShowPlan)}
          {optionRow(1, 'Plan and create the presentation in one go', onSkipToPlan)}
          {showBackToQuestions && optionRow(2, 'Revise answers to questions', onBackToQuestions)}

        </div>
      </div>
    </div>
  )
}

const MAX_CHARS = 4000
const SIDEBAR_OFFSET = 88
const CARD_MAX_WIDTH = 752
// collapsed card: loading header (~53px) + segmented bar (~15px) + input section (116px) + buffer
const CARD_COLLAPSED_H = 158 // header (~44px) + bottom slot (116px) + border (2px) - overlap buffer
const ANIM_DURATION = 0.55
const ANIM_EASE = [0.4, 0, 0.2, 1]
const NAV_H = 67 // TopBar: marginTop(18) + minHeight(48) + border(1)

const CARD_BOTTOM_OFFSET = 24

function getCardDims() {
  const vw = window.innerWidth
  const available = vw - SIDEBAR_OFFSET
  const cardWidth = Math.min(CARD_MAX_WIDTH, Math.max(200, available - 64))
  const hInset = Math.max(0, (available - cardWidth) / 2)
  return {
    top: window.innerHeight - CARD_COLLAPSED_H - CARD_BOTTOM_OFFSET,
    left: SIDEBAR_OFFSET + hInset,
    right: hInset,
    bottom: CARD_BOTTOM_OFFSET,
  }
}

function ThinkingIcon() {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 19.37 36" style={{ width: 13, height: 23, flexShrink: 0, overflow: 'visible' }}>
      <style dangerouslySetInnerHTML={{ __html: `.so{animation:so 1.5s cubic-bezier(.4,0,.2,1) infinite;transform-origin:9.685px 18px}.sos{animation:so 1.5s cubic-bezier(.6,0,.2,1) infinite;transform-origin:9.685px 18px}.ss{fill:currentColor;animation:sss 1.5s cubic-bezier(.4,0,.2,1) infinite}.sl{fill:currentColor;animation:sls 1.5s cubic-bezier(.4,0,.2,1) infinite}@keyframes so{0%{transform:rotate(0)}75%,100%{transform:rotate(180deg)}}@keyframes sss{0%{transform:rotate(0)}75%,100%{transform:rotate(360deg)}}@keyframes sls{0%{transform:rotate(0)}75%,100%{transform:rotate(180deg)}}` }} />
      <g className="sos"><path className="ss" style={{ transformOrigin: '14.87px 24.81px' }} d="M13.76,21.64c-1.37,1.37-2.23,3.27-2.23,5.37v1.58h7.61v-9.16c-2.1,0-4,.85-5.38,2.22Z"/></g>
      <g className="so"><path className="sl" style={{ transformOrigin: '15.32px 8.29px' }} d="M11.5.21v8.73c0,4.21,3.42,7.62,7.64,7.62V7.83c0-4.21-3.42-7.62-7.64-7.62Z"/></g>
      <g className="sos"><path className="ss" style={{ transformOrigin: '4.5px 11.17px' }} d="M5.62,14.34c1.37-1.37,2.23-3.27,2.23-5.37v-1.58H.24v9.16c2.1,0,4-.85,5.38-2.22Z"/></g>
      <g className="so"><path className="sl" style={{ transformOrigin: '4.05px 27.7px' }} d="M7.87,35.77v-8.73c0-4.21-3.42-7.62-7.64-7.62v8.73c0,4.21,3.42,7.62,7.64,7.62Z"/></g>
    </svg>
  )
}

function TemplafySpinner() {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 19.37 36" style={{ width: 11, height: 20, flexShrink: 0, overflow: 'visible' }}>
      <style dangerouslySetInnerHTML={{ __html: `.fcso{animation:fcso 1.5s cubic-bezier(.4,0,.2,1) infinite;transform-origin:9.685px 18px}.fcsos{animation:fcso 1.5s cubic-bezier(.6,0,.2,1) infinite;transform-origin:9.685px 18px}.fcss{fill:currentColor;animation:fcsss 1.5s cubic-bezier(.4,0,.2,1) infinite}.fcsl{fill:currentColor;animation:fcsls 1.5s cubic-bezier(.4,0,.2,1) infinite}@keyframes fcso{0%{transform:rotate(0)}75%,100%{transform:rotate(180deg)}}@keyframes fcsss{0%{transform:rotate(0)}75%,100%{transform:rotate(360deg)}}@keyframes fcsls{0%{transform:rotate(0)}75%,100%{transform:rotate(180deg)}}` }} />
      <g className="fcsos"><path className="fcss" style={{ transformOrigin: '14.87px 24.81px' }} d="M13.76,21.64c-1.37,1.37-2.23,3.27-2.23,5.37v1.58h7.61v-9.16c-2.1,0-4,.85-5.38,2.22Z"/></g>
      <g className="fcso"><path className="fcsl" style={{ transformOrigin: '15.32px 8.29px' }} d="M11.5.21v8.73c0,4.21,3.42,7.62,7.64,7.62V7.83c0-4.21-3.42-7.62-7.64-7.62Z"/></g>
      <g className="fcsos"><path className="fcss" style={{ transformOrigin: '4.5px 11.17px' }} d="M5.62,14.34c1.37-1.37,2.23-3.27,2.23-5.37v-1.58H.24v9.16c2.1,0,4-.85,5.38-2.22Z"/></g>
      <g className="fcso"><path className="fcsl" style={{ transformOrigin: '4.05px 27.7px' }} d="M7.87,35.77v-8.73c0-4.21-3.42-7.62-7.64-7.62v8.73c0,4.21,3.42,7.62,7.64,7.62Z"/></g>
    </svg>
  )
}

function SegmentedBar({ progress, segments = 8 }) {
  const filled = Math.round((progress || 0) * segments)
  return (
    <div style={{ display: 'flex', gap: 3, padding: '0 14px 12px' }}>
      {Array.from({ length: segments }, (_, i) => (
        <div key={i} style={{ flex: 1, height: 3, borderRadius: 2, background: i < filled ? '#4A61ED' : '#e5e7eb', transition: 'background 0.4s ease' }} />
      ))}
    </div>
  )
}

function questionToLabel(question) {
  let s = question
    .replace(/\s*[-–]\s*[^?]+\??$/, '') // strip trailing option list: " - a, b, or c?"
    .replace(/\s*\([^)]*\)\??$/, '')     // strip trailing "(e.g. ...)"
    .replace(/\?$/, '')
    .trim()

  // "What should [X] be titled/named/called?" → "[X] title/name"
  const titledMatch = s.match(/^what should (?:the |this |a |an )?(.+?) be (titled|named|called)$/i)
  if (titledMatch) {
    const verbMap = { titled: 'title', named: 'name', called: 'name' }
    s = `${titledMatch[1]} ${verbMap[titledMatch[2].toLowerCase()] || titledMatch[2]}`
  } else {
    s = s
      // "What is/are/should/... [the/this/a] [noun]" → "[noun]"
      .replace(/^what (is|are|was|were|will|would|could|should) (be )?(the |this |a |an |your |our )?/i, '')
      .replace(/^what\s+/i, '') // "What [noun] [verb]?" - strip just "what"
      .replace(/^when (is|does|did|will|should|would) (the |this |a |an |current )?/i, '')
      .replace(/^when\s+/i, '')
      .replace(/^who (is|are|was|were|will be) (the |this |a |an )?/i, '')
      .replace(/^who\s+/i, '')
      .replace(/^how (many|much|long|often) (\w+ )?(the |this |a |an )?/i, '')
      .replace(/^how\s+/i, '')
      .replace(/^which (of |the )?/i, '')
      .replace(/^(describe|provide|list|specify|name) (the |a |an |your )?/i, '')
      // Strip any remaining leading auxiliaries after question word removal
      .replace(/^(is|are|was|were|does|do|did|should|would|could|will|has|have) (the |this |a |an )?/i, '')
      .replace(/^(the |this |a |an )\s*/i, '')
      .trim()
  }

  return s.charAt(0).toUpperCase() + s.slice(1)
}

function generateLocalReply(userMsg, docName, chatHistory) {
  const msg = userMsg.trim().toLowerCase()
  const lastAiMsg = chatHistory
    ? [...chatHistory].reverse().find(m => m.role === 'assistant')?.content?.toLowerCase() || ''
    : ''
  const aiAskedQuestion = lastAiMsg.includes('?')
  if (/^(hi|hey|hello|yo|sup|hiya|howdy|morning|evening|afternoon)\b/.test(msg)) return `Hi! Do you have any more information that can help make this ${docName}?`
  if (/^(thanks|thank you|thx|cheers|ty|appreciate)\b/.test(msg)) return `You're welcome! Let me know if there's anything else you'd like to add.`
  if (/^(no|nah|nope|not really|nothing|none|i don'?t|idk|don'?t know|not sure)\b/.test(msg)) {
    if (aiAskedQuestion) return `No worries! You can always come back and add more later. Feel free to hit "Skip questions" whenever you're ready, or fill in any of the questions above.`
    return `That's fine! If anything comes to mind later, just type it here. Otherwise, go ahead and skip whenever you're ready.`
  }
  if (/\b(change|switch|different|wrong)\b.*\b(document|doc|type|template|format)\b/.test(msg) || /\b(start over|start again|restart|redo|go back|wrong one)\b/.test(msg)) return { type: 'navigate', action: 'restart', message: `No problem - heading back so you can pick a different document type.` }
  if (/\b(skip|done|create|generate|build|make it|go ahead|proceed|finish)\b/.test(msg) && msg.length < 40) return { type: 'navigate', action: 'outline', message: `On it - creating the outline now.` }
  if (/\?$/.test(msg.trim())) return `Good question! Feel free to share details like who it's for or what it should cover, and the relevant fields will be filled in automatically.`
  if (/^(yes|yeah|yep|ok|okay|sure|got it|sounds good|alright|right|cool|nice)\b/.test(msg)) return `Great! Just share any details here and I'll fill in the relevant fields, or go ahead and fill them in directly above.`
  if (msg.length < 10) return `No problem - just share any details about the ${docName} when you're ready, or fill in the questions above.`
  return `Thanks for that context! I've noted it down. If you have any more details for the ${docName}, keep them coming - or fill in the questions above directly.`
}

export function StepChat() {
  const {
    stage, inputValue: initialInput, selectedTemplate, setStage,
    setDocumentType, setDocumentTitle, setQuestions, setQuestionVariant, setAnswer,
    resetFlow, documentType, questions, answers, setChatMessages, setChatPanelState,
    chatMessages, planSpeed, setPlanSpeed, selectedTheme, setSelectedTheme,
    startFinalizingRef, autoFinalizeRef, setTemplate, setAiCreate,
  } = useDocument()

  // ── Full-screen chat state ───────────────────────────────────────────────────
  const [inputValue, setInputValue] = useState('')
  const [themeDialogOpen, setThemeDialogOpen] = useState(false)
  const [templateBrowserOpen, setTemplateBrowserOpen] = useState(false)
  const [slideCount, setSlideCount] = useState('Auto')
  const [textDensity, setTextDensity] = useState('Auto')
  const [slideCountOpen, setSlideCountOpen] = useState(false)
  const [textDensityOpen, setTextDensityOpen] = useState(false)
  const [modeDropdownOpen, setModeDropdownOpen] = useState(false)
  const mode = planSpeed
  const setMode = setPlanSpeed
  const isRestoredChat = chatMessages?.length > 0
  const [isFocused, setIsFocused] = useState(false)
  const [messages, setMessages] = useState(() => isRestoredChat ? chatMessages : [])
  const [isThinking, setIsThinking] = useState(false)
  const [thinkingStatus, setThinkingStatus] = useState('')
  const [questionsVisible, setQuestionsVisible] = useState(false)
  const [finalCardVisible, setFinalCardVisible] = useState(() =>
    isRestoredChat && questions.length > 0 && Object.values(answers).some(v => v && String(v).trim())
  )
  const [exitingToChat, setExitingToChat] = useState(false)
  const [questionsExiting, setQuestionsExiting] = useState(false)
  const [cameFromFinalCard, setCameFromFinalCard] = useState(false)
  const [confirmDialog, setConfirmDialog] = useState(null)
  const [exitingToOutline, setExitingToOutline] = useState(false)
  const [questionsSeen, setQuestionsSeen] = useState(() => isRestoredChat && questions.length > 0)
  const [askedForNewDoc, setAskedForNewDoc] = useState(false)
  const [typeaheadDismissed, setTypeaheadDismissed] = useState(false)
  const qProgressRef = useRef(null)

  // ── Typeahead template search ─────────────────────────────────────────────────
  const aiTemplates = templates.filter(t => t.type === 'aiQuestion')
  const { results: typeaheadResults, clearResults: clearTypeahead } = useTemplateSearch(inputValue, aiTemplates)
  const showTypeahead = inputValue.trim().length >= 5 && typeaheadResults.length > 0 && !typeaheadDismissed

  // Reset dismissed state when input drops below threshold (user cleared and started fresh)
  useEffect(() => {
    if (inputValue.trim().length < 5) setTypeaheadDismissed(false)
  }, [inputValue])

  // ── Refs ─────────────────────────────────────────────────────────────────────
  const chatEndRef = useRef(null)
  const chatInputRef = useRef(null)
  const chatHistoryRef = useRef(isRestoredChat ? chatMessages.map(m => ({ role: m.role, content: m.content })) : [])
  const didAutoSend = useRef(isRestoredChat)
  const documentTypeRef = useRef(documentType || '')
  const wentBackToChatRef = useRef(false)
  const suppressQuestionsScrollRef = useRef(false)
  const mountMessageCountRef = useRef(null)
  const [initialAnimComplete, setInitialAnimComplete] = useState(!selectedTemplate)
  const questionsFormRef = useRef(null)
  const scrollAreaRef = useRef(null)

  // ── Reset questionsSeen only when questions are replaced with a new non-empty set ──
  const isFirstQuestionsRender = useRef(true)
  useEffect(() => {
    if (isFirstQuestionsRender.current) { isFirstQuestionsRender.current = false; return }
    if (questions.length === 0) return // clearing questions shouldn't hide the "back to questions" button
    setQuestionsSeen(false)
    qProgressRef.current = null
  }, [questions])

  // ── Initial animation gate ────────────────────────────────────────────────────
  useEffect(() => {
    if (selectedTemplate && !initialAnimComplete) {
      const t = setTimeout(() => setInitialAnimComplete(true), 900)
      return () => clearTimeout(t)
    }
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  // ── Context sync ─────────────────────────────────────────────────────────────
  useEffect(() => { if (messages.length > 0) setChatMessages(messages) }, [messages, setChatMessages])
  useEffect(() => { setChatPanelState({ questionsVisible }) }, [questionsVisible, setChatPanelState])
  useEffect(() => { documentTypeRef.current = documentType }, [documentType])

  const originalSetDocumentType = setDocumentType
  const setDocumentTypeSync = useCallback((val) => {
    documentTypeRef.current = val ? val.charAt(0).toUpperCase() + val.slice(1) : val
    originalSetDocumentType(val)
  }, [originalSetDocumentType])

  // ── Stage interception ───────────────────────────────────────────────────────
  const setStageIntercepted = useCallback((s) => {
    if (s === 'SHOW_QUESTIONS') {
      setAskedForNewDoc(false)
      setIsThinking(false)
      const docName = documentTypeRef.current || 'document'
      const isTemplate = !!selectedTemplate
      const readyVariants = [
        `Here we go - answer the questions below and I'll build your ${docName}.`,
        `A few quick questions below - answer them and we'll be ready to go.`,
        `Almost there. Answer the questions below to continue.`,
        `Got what I need to get started. Answer the questions below.`,
      ]
      if (isTemplate) {
        const msg = { role: 'assistant', content: readyVariants[Math.floor(Math.random() * readyVariants.length)] }
        setMessages(prev => [...prev, msg])
        chatHistoryRef.current.push(msg)
        setTimeout(() => { setQuestionsVisible(true); setQuestionsSeen(true) }, 900)
      } else {
        const readyMsg = { role: 'assistant', content: readyVariants[Math.floor(Math.random() * readyVariants.length)] }
        setMessages(prev => [...prev, readyMsg])
        chatHistoryRef.current.push(readyMsg)
        setTimeout(() => { setQuestionsVisible(true); setQuestionsSeen(true) }, 900)
      }
      return
    }
    setStage(s)
  }, [setStage, selectedTemplate])

  // ── Template switch (user changes agent flow mid-chat) ───────────────────────
  const handleTemplateSwitch = useCallback((newTemplate) => {
    // newTemplate === null means "Create from scratch" (AI-guided)
    const isAiCreate = !newTemplate
    if (!isAiCreate && newTemplate.id === selectedTemplate?.id) return
    if (isAiCreate && !selectedTemplate) return

    const newTemplateName = newTemplate?.name || 'Create from scratch'
    const userMsg = { role: 'user', content: `Switch to: ${newTemplateName}` }
    setMessages(prev => [...prev, userMsg])
    chatHistoryRef.current.push(userMsg)

    // Hide any visible questions/final card
    setQuestionsVisible(false)
    setFinalCardVisible(false)

    // Update template/aiCreate in context (also resets answers)
    if (isAiCreate) {
      setAiCreate(true)
      setTemplate(null)
    } else {
      setTemplate(newTemplate)
    }

    if (!questionsSeen) {
      // Questions haven't appeared yet — ask context question for the new type
      setTimeout(() => {
        const prompt = isAiCreate
          ? `Sure — what kind of document do you want to create? Describe what you have in mind.`
          : (TEMPLATE_CONTEXT_PROMPTS[newTemplate.id] || TEMPLATE_CONTEXT_FALLBACK(newTemplateName))
        const aiMsg = { role: 'assistant', content: prompt }
        setMessages(prev => [...prev, aiMsg])
        chatHistoryRef.current.push(aiMsg)
      }, 350)
    } else {
      // Questions have already been shown — ask AI to assess how much prior context carries over
      setIsThinking(true)
      const priorHistory = [...chatHistoryRef.current]
      processSelection({
        inputValue: isAiCreate ? `I want to start from scratch and create something different` : `I want to create a ${newTemplateName} instead`,
        selectedTemplate: null,
        aiCreateEnabled: true,
        setStatus: setThinkingStatus,
        setDocumentType: setDocumentTypeSync,
        setDocumentTitle,
        setQuestions,
        setQuestionVariant,
        setAnswer,
        setStage: setStageIntercepted,
        chatHistory: priorHistory,
      }).then((result) => {
        setIsThinking(false)
        setThinkingStatus('')
        if (result?.clarificationResponse) {
          const aiMsg = { role: 'assistant', content: result.clarificationResponse }
          setMessages(prev => [...prev, aiMsg])
          chatHistoryRef.current.push(aiMsg)
        }
      }).catch(() => { setIsThinking(false); setThinkingStatus('') })
    }
  }, [selectedTemplate, questionsSeen, setTemplate, setAiCreate, setStageIntercepted, setDocumentTypeSync,
      setDocumentTitle, setQuestions, setQuestionVariant, setAnswer])

  // ── Step back (topbar back button) ───────────────────────────────────────────
  const handleStepBack = useCallback(() => {
    resetFlow()
  }, [resetFlow])

  // ── Back to chat ─────────────────────────────────────────────────────────────
  const handleBackToChat = useCallback(() => {
    setExitingToChat(true)
    setQuestionsVisible(false)
    setFinalCardVisible(false)
    wentBackToChatRef.current = true
    setTimeout(() => {
      setExitingToChat(false)
      chatInputRef.current?.focus()
      const userPhrases = [
        `Take me back to the chat`,
        `I need to type in the chat`,
        `Back to chat`,
        `Let me add something in the chat`,
        `I want to go back to the chat`,
      ]
      const aiPrompts = [
        `What would you like to change?`,
        `What's on your mind?`,
        `What did you want to add?`,
        `Anything you'd like to adjust before we continue?`,
        `What else did you want to cover?`,
        `What would you like to tweak?`,
        `What did you have in mind?`,
      ]
      const userMsg = { role: 'user', content: userPhrases[Math.floor(Math.random() * userPhrases.length)] }
      const aiMsg = { role: 'assistant', content: aiPrompts[Math.floor(Math.random() * aiPrompts.length)] }
      setMessages(prev => [...prev, userMsg, aiMsg])
      chatHistoryRef.current.push(userMsg, aiMsg)
    }, 320)
  }, [])

  // ── Batch 1 complete → close form → "I have everything" message → final card ──
  const handleBatch1Complete = useCallback((qaPairs) => {
    setQuestionsExiting(true)
    setQuestionsVisible(false)
    setTimeout(() => setQuestionsExiting(false), 220)

    // Build full answer set: context answers (choice questions) + form answers (text questions)
    const contextPairs = questions
      .filter(q => answers[q.id] && String(answers[q.id]).trim())
      .map(q => ({ question: q.text, answer: String(answers[q.id]).trim() }))
    const allPairsMap = new Map(contextPairs.map(p => [p.question, p]))
    if (qaPairs) qaPairs.forEach(p => allPairsMap.set(p.question, p))
    const allPairs = [...allPairsMap.values()]

    if (allPairs.length > 0) {
      const qaText = allPairs.map(p => `Q: ${p.question}\nA: ${p.answer}`).join('\n\n')
      const userMsg = { role: 'user', content: qaText, qaDisplay: allPairs }
      setMessages(prev => [...prev, userMsg])
      chatHistoryRef.current.push({ role: 'user', content: qaText })
    }
    setIsThinking(true)
    setTimeout(() => {
      setIsThinking(false)
      const variants = [
        `I think I have everything I need. Want to add anything, or shall I start building the plan?`,
        `That's enough to get going - anything else to add, or should I start creating?`,
        `Good to go. Is there anything you'd like to include, or shall I start on the plan?`,
        `All set. Anything to add before I start, or should I go ahead?`,
        `I've got what I need. Want to throw anything else in, or shall I get started?`,
      ]
      const aiMsg = { role: 'assistant', content: variants[Math.floor(Math.random() * variants.length)] }
      setMessages(prev => [...prev, aiMsg])
      chatHistoryRef.current.push(aiMsg)
      setTimeout(() => setFinalCardVisible(true), 300)
    }, 1200)
  }, [questions, answers])

  // ── Final card handlers ────────────────────────────────────────────────────
  const triggerOutlineTransition = useCallback(() => {
    setExitingToOutline(true)
    setFinalCardVisible(false)
    setStage(STAGES.OUTLINE)
  }, [setStage])

  const handleShowPlan = useCallback(() => {
    triggerOutlineTransition()
  }, [triggerOutlineTransition])

  const handleSkipToPlan = useCallback(() => {
    if (autoFinalizeRef) autoFinalizeRef.current = true
    triggerOutlineTransition()
  }, [triggerOutlineTransition, autoFinalizeRef])

  const handleMoreToAdd = useCallback(() => {
    setExitingToChat(true)
    setFinalCardVisible(false)
    wentBackToChatRef.current = true
    setTimeout(() => {
      setExitingToChat(false)
      setCameFromFinalCard(true)
      const aiPrompts = [
        `What else did you want to add?`,
        `What did you have in mind to add?`,
        `Go ahead - what would you like to include?`,
      ]
      const userMsg = { role: 'user', content: `I have more to add` }
      const aiMsg = { role: 'assistant', content: aiPrompts[Math.floor(Math.random() * aiPrompts.length)] }
      setMessages(prev => [...prev, userMsg, aiMsg])
      chatHistoryRef.current.push(userMsg, aiMsg)
    }, 320)
  }, [])

  // ── Go to questions ───────────────────────────────────────────────────────────
  const handleGoToQuestions = useCallback(() => {
    const userPhrases = [
      `Take me back to the questions`,
      `Let me go back to the questions`,
      `Back to the questions`,
      `I want to revisit the questions`,
    ]
    const userMsg = { role: 'user', content: userPhrases[Math.floor(Math.random() * userPhrases.length)] }
    setMessages(prev => [...prev, userMsg])
    chatHistoryRef.current.push(userMsg)
    suppressQuestionsScrollRef.current = true
    setTimeout(() => setQuestionsVisible(true), 200)
    setFinalCardVisible(false)
  }, [])

  // ── Auto-send initial message ─────────────────────────────────────────────────
  useEffect(() => {
    if (initialInput && !didAutoSend.current) {
      didAutoSend.current = true
      const userMsg = { role: 'user', content: initialInput }
      chatHistoryRef.current = [userMsg]
      setMessages(selectedTemplate ? [] : [userMsg])
      setIsThinking(true)
      processSelection({
        inputValue: initialInput,
        selectedTemplate: selectedTemplate || null,
        aiCreateEnabled: !selectedTemplate,
        setStatus: setThinkingStatus,
        setDocumentType: setDocumentTypeSync,
        setDocumentTitle, setQuestions, setQuestionVariant, setAnswer,
        setStage: setStageIntercepted,
        chatHistory: [],
      }).then((result) => {
        setIsThinking(false)
        setThinkingStatus('')
        if (result?.clarificationResponse) {
          const aiMsg = { role: 'assistant', content: result.clarificationResponse }
          setMessages(prev => [...prev, aiMsg])
          chatHistoryRef.current.push(aiMsg)
        }
      }).catch(() => { setIsThinking(false); setThinkingStatus('') })
    }
  }, [initialInput]) // eslint-disable-line react-hooks/exhaustive-deps

  // ── Scroll: latest message scrolls to top ────────────────────────────────────
  // Uses offsetTop (not getBoundingClientRect) so CSS transforms from Framer Motion
  // animations don't affect the position calculation.
  // Stored in a ref so effects always call the latest version (no stale closures)
  const scrollLastMessageToTopRef = useRef(null)
  scrollLastMessageToTopRef.current = () => {
    const container = scrollAreaRef.current
    if (!container) return
    const PADDING_TOP = 16

    // If the latest AI message is not fully in view, scroll it into view first
    const aiMsgs = container.querySelectorAll('[data-chat-ai-msg]')
    const lastAI = aiMsgs[aiMsgs.length - 1]
    if (lastAI) {
      const msgTop = lastAI.offsetTop
      const msgBottom = msgTop + lastAI.offsetHeight
      const viewTop = container.scrollTop
      const viewBottom = viewTop + container.clientHeight
      if (msgBottom > viewBottom) {
        container.scrollTo({ top: Math.max(0, msgTop - PADDING_TOP), behavior: 'smooth' })
        return
      }
    }

    // AI message is in view - apply the standard rule: last user message to top
    const userMsgs = container.querySelectorAll('[data-chat-msg]')
    if (!userMsgs.length) return
    const el = userMsgs[userMsgs.length - 1]
    container.scrollTo({ top: Math.max(0, el.offsetTop - PADDING_TOP), behavior: 'smooth' })
  }

  useEffect(() => {
    const t = setTimeout(() => scrollLastMessageToTopRef.current?.(), 150)
    return () => clearTimeout(t)
  }, [messages])

  useEffect(() => {
    // Reset suppression flag whenever questionsVisible changes
    if (suppressQuestionsScrollRef.current) suppressQuestionsScrollRef.current = false
  }, [questionsVisible])

  useEffect(() => {
    if (!isThinking) chatInputRef.current?.focus()
  }, [isThinking])

  // ── Full-screen submit ────────────────────────────────────────────────────────
  const handleSubmit = () => {
    if (!inputValue.trim() || isThinking) return
    const msg = inputValue
    setInputValue('')
    setCameFromFinalCard(false)
    setTypeaheadDismissed(false)
    clearTypeahead()
    const userMsgObj = { role: 'user', content: msg }
    setMessages(prev => [...prev, userMsgObj])
    const priorHistory = [...chatHistoryRef.current]
    chatHistoryRef.current.push(userMsgObj)

    // If questions are visible, handle navigation shortcuts first (skip/restart/outline).
    if (questionsVisible) {
      const docName = documentTypeRef.current || 'presentation'
      const reply = generateLocalReply(msg, docName, chatHistoryRef.current)
      if (typeof reply === 'object' && reply.type === 'navigate') {
        const navMsg = { role: 'assistant', content: reply.message }; setMessages(prev => [...prev, navMsg]); chatHistoryRef.current.push(navMsg)
        setTimeout(() => { if (reply.action === 'restart') resetFlow(); else if (reply.action === 'outline') setStage(STAGES.OUTLINE) }, 1200)
        return
      }
      setQuestionsVisible(false)
      setQuestions([])
    }

    // If the user came back from the questions phase, classify intent before deciding what to do.
    if (wentBackToChatRef.current) {
      wentBackToChatRef.current = false
      const currentDocType = documentTypeRef.current

      if (isInitialized() && currentDocType) {
        setIsThinking(true)
        setThinkingStatus('Thinking...')
        classifyIntent(msg, currentDocType, priorHistory)
          .then(({ type, chatResponse }) => {
            if (type === 'add_context') {
              // Acknowledge and re-show existing questions
              setIsThinking(false)
              setThinkingStatus('')
              if (chatResponse) {
                const aiMsg = { role: 'assistant', content: chatResponse }
                setMessages(prev => [...prev, aiMsg])
                chatHistoryRef.current.push(aiMsg)
              }
              setTimeout(() => { setQuestionsVisible(true); setQuestionsSeen(true) }, chatResponse ? 400 : 0)
            } else if (type === 'chat') {
              // Conversational reply - no questions change
              setIsThinking(false)
              setThinkingStatus('')
              if (chatResponse) {
                const aiMsg = { role: 'assistant', content: chatResponse }
                setMessages(prev => [...prev, aiMsg])
                chatHistoryRef.current.push(aiMsg)
              }
            } else {
              // new_doc - acknowledge then re-run processSelection
              setAskedForNewDoc(true)
              if (chatResponse) {
                const aiMsg = { role: 'assistant', content: chatResponse }
                setMessages(prev => [...prev, aiMsg])
                chatHistoryRef.current.push(aiMsg)
              }
              setQuestions([])
              processSelection({
                inputValue: msg,
                selectedTemplate: null,
                aiCreateEnabled: true,
                setStatus: setThinkingStatus,
                setDocumentType: setDocumentTypeSync,
                setDocumentTitle, setQuestions, setQuestionVariant, setAnswer,
                setStage: setStageIntercepted,
                chatHistory: [...chatHistoryRef.current],
              }).then((result) => {
                setIsThinking(false)
                setThinkingStatus('')
                if (result?.clarificationResponse) {
                  const aiMsg = { role: 'assistant', content: result.clarificationResponse }
                  setMessages(prev => [...prev, aiMsg])
                  chatHistoryRef.current.push(aiMsg)
                }
              }).catch(() => { setIsThinking(false); setThinkingStatus('') })
            }
          })
          .catch(() => {
            // Classify failed - fall through to normal processSelection
            wentBackToChatRef.current = false
            runProcessSelection(msg, priorHistory)
          })
        return
      }
    }

    runProcessSelection(msg, priorHistory)
  }

  const runProcessSelection = (msg, priorHistory) => {
    setIsThinking(true)
    processSelection({
      inputValue: msg,
      selectedTemplate: selectedTemplate || null,
      aiCreateEnabled: !selectedTemplate,
      setStatus: setThinkingStatus,
      setDocumentType: setDocumentTypeSync,
      setDocumentTitle, setQuestions, setQuestionVariant, setAnswer,
      setStage: setStageIntercepted,
      chatHistory: priorHistory,
    }).then((result) => {
      setIsThinking(false)
      setThinkingStatus('')
      if (result?.clarificationResponse) {
        const aiMsg = { role: 'assistant', content: result.clarificationResponse }
        setMessages(prev => [...prev, aiMsg])
        chatHistoryRef.current.push(aiMsg)
      }
    }).catch(() => { setIsThinking(false); setThinkingStatus('') })
  }

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey && inputValue.trim()) { e.preventDefault(); handleSubmit() }
  }

  // ── Exit target (card position - computed fresh each render so exit captures latest layout) ──
  const exitDims = getCardDims()
  const [isPresent, safeToRemove] = usePresence()

  // Unmount after exit animations complete so fixed elements don't block StepOutline's TopBar.
  // When exiting to outline, hold in DOM for 420ms so the clip-path morph finishes before unmount.
  useEffect(() => {
    if (!isPresent) {
      const t = setTimeout(() => safeToRemove(), exitingToOutline ? 420 : 0)
      return () => clearTimeout(t)
    }
  }, [isPresent, safeToRemove, exitingToOutline])

  const thinking = isThinking
  // Morph to card only when transitioning to outline; fade out on cancel
  const exitToOutline = stage === STAGES.OUTLINE || stage === STAGES.EDITOR

  // ── RENDER ────────────────────────────────────────────────────────────────────
  // clip-path values that mirror the background panel's position animation.
  // Animating these (not the content's position) keeps content pixel-stationary on screen.
  const clipStart = 'inset(0px 0px 0px 0px round 0px)'
  const clipEnd = `inset(${exitDims.top - NAV_H}px ${exitDims.right}px ${exitDims.bottom}px ${exitDims.left - SIDEBAR_OFFSET}px round 16px)`

  return (
    <>
    <AppSidebar collapsed onToggleCollapse={() => {}} activeSection="create" onSectionChange={() => {}} />

    {/* Background panel - white fill + shadow + border-radius, fades out on exit to outline */}
    <motion.div
      initial={{ top: NAV_H, left: SIDEBAR_OFFSET, right: 0, bottom: 0, borderRadius: '0px', opacity: 1 }}
      animate={{
        top: NAV_H, left: SIDEBAR_OFFSET, right: 0, bottom: 0, borderRadius: '0px',
        opacity: (!isPresent || exitingToOutline) ? 0 : 1,
      }}
      transition={{ duration: exitingToOutline ? 0.35 : ANIM_DURATION, ease: ANIM_EASE }}
      style={{
        position: 'fixed',
        background: 'white',
        zIndex: 20,
        boxShadow: '0 4px 32px rgba(0,0,0,0.10)',
        pointerEvents: isPresent ? 'auto' : 'none',
      }}
    />

    {/* Top bar - fades in on enter after page clears, slides up + fades out on exit to outline */}
    <motion.div
      initial={{ opacity: 0, y: 0 }}
      animate={{
        opacity: isPresent && !exitingToOutline ? 1 : 0,
        y: exitingToOutline ? -10 : 0,
      }}
      transition={{ duration: 0.25, delay: isPresent && !exitingToOutline ? 0.1 : 0 }}
      style={{
        position: 'fixed',
        top: 0,
        left: SIDEBAR_OFFSET,
        right: 0,
        height: NAV_H,
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        padding: '0 16px 0 32px',
        borderBottom: '1px solid #DFDFDF',
        background: 'white',
        zIndex: 22,
        pointerEvents: isPresent ? 'auto' : 'none',
      }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexShrink: 0 }}>
        <button
          onClick={handleStepBack}
          style={{
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            width: 24, height: 24, border: 'none', background: 'none',
            cursor: 'pointer', color: '#464646', borderRadius: 6, flexShrink: 0,
          }}
          onMouseEnter={(e) => { e.currentTarget.style.background = '#f0f0f0' }}
          onMouseLeave={(e) => { e.currentTarget.style.background = 'none' }}
        >
          <ChevronLeftIcon size={12} />
        </button>
        <span style={{ fontSize: 14, fontWeight: 600, color: '#464646' }}>
          Step 1/3 <span style={{ color: '#999', margin: '0 4px' }}>&middot;</span>
          <span style={{ fontWeight: 400, color: '#737373' }}>Refine request</span>
        </span>
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexShrink: 0 }}>

        {/* Create from scratch pill + typeahead callout */}
        <div style={{ position: 'relative' }}>
          {/* Typeahead callout — appears above the pill */}
          <AnimatePresence>
            {showTypeahead && (
              <motion.div
                key="typeahead-callout"
                initial={{ opacity: 0, y: 8, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 4, scale: 0.97, transition: { duration: 0.12 } }}
                transition={{ type: 'spring', stiffness: 420, damping: 22 }}
                style={{
                  position: 'absolute',
                  bottom: 'calc(100% + 8px)',
                  right: 0,
                  background: 'white',
                  borderRadius: 14,
                  boxShadow: '0 4px 20px rgba(0,0,0,0.12), 0 0 0 1px rgba(0,0,0,0.06)',
                  padding: '10px 10px 8px',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 4,
                  zIndex: 30,
                  minWidth: 220,
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 2 }}>
                  <span style={{ fontSize: 11, fontWeight: 500, color: '#999', textTransform: 'uppercase', letterSpacing: '0.04em' }}>Switch to</span>
                  <button
                    onClick={() => setTypeaheadDismissed(true)}
                    style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#bbb', padding: 2, display: 'flex', alignItems: 'center', borderRadius: 4 }}
                    onMouseEnter={e => e.currentTarget.style.color = '#666'}
                    onMouseLeave={e => e.currentTarget.style.color = '#bbb'}
                  >
                    <X size={12} />
                  </button>
                </div>
                {typeaheadResults.slice(0, 3).map(({ template: t }) => (
                  <MiniTemplateCard
                    key={t.id}
                    template={t}
                    selected={selectedTemplate?.id === t.id}
                    onClick={() => {
                      setTypeaheadDismissed(true)
                      handleTemplateSwitch(t)
                    }}
                  />
                ))}
              </motion.div>
            )}
          </AnimatePresence>

          <button
            onClick={() => setTemplateBrowserOpen(true)}
            style={{ display: 'flex', alignItems: 'center', gap: 8, height: 40, padding: '0 16px', borderRadius: 58, background: 'white', border: 'none', cursor: 'pointer', color: '#323232', fontSize: 14, fontWeight: 400, boxShadow: '0px 0px 0px 1px rgba(41,48,56,0.06), 0px 2px 4px rgba(41,48,56,0.03), 0px 6px 12px rgba(41,48,56,0.03)', transition: 'box-shadow 0.15s', whiteSpace: 'nowrap' }}
            onMouseEnter={e => e.currentTarget.style.boxShadow = '0px 0px 0px 1px rgba(41,48,56,0.02), 0px 4px 8px 0px rgba(41,48,56,0.05), 0px 12px 24px 0px rgba(41,48,56,0.05)'}
            onMouseLeave={e => e.currentTarget.style.boxShadow = '0px 0px 0px 1px rgba(41,48,56,0.06), 0px 2px 4px rgba(41,48,56,0.03), 0px 6px 12px rgba(41,48,56,0.03)'}
          >
            {selectedTemplate ? (() => {
              const { color, shapeIndex } = getTemplateAppearance(selectedTemplate)
              return (
                <div style={{ width: 28, height: 28, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                  <CardMorphGuy color={color} shapeIndex={shapeIndex} size={28} />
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

        {/* Theme pill */}
        <button
          onClick={() => setThemeDialogOpen(true)}
          style={{ display: 'flex', alignItems: 'center', gap: 8, height: 40, padding: '0 16px', borderRadius: 58, background: 'white', border: 'none', cursor: 'pointer', fontSize: 14, fontWeight: 400, color: '#323232', boxShadow: '0px 0px 0px 1px rgba(41,48,56,0.06), 0px 2px 4px rgba(41,48,56,0.03), 0px 6px 12px rgba(41,48,56,0.03)', transition: 'box-shadow 0.15s', whiteSpace: 'nowrap' }}
          onMouseEnter={e => e.currentTarget.style.boxShadow = '0px 0px 0px 1px rgba(41,48,56,0.02), 0px 4px 8px 0px rgba(41,48,56,0.05), 0px 12px 24px 0px rgba(41,48,56,0.05)'}
          onMouseLeave={e => e.currentTarget.style.boxShadow = '0px 0px 0px 1px rgba(41,48,56,0.06), 0px 2px 4px rgba(41,48,56,0.03), 0px 6px 12px rgba(41,48,56,0.03)'}
        >
          Theme
          <img
            src={`/themes/${THEMES.find(t => t.id === selectedTheme)?.folder || 'Minimalist'}/Slide1.jpeg`}
            alt={THEMES.find(t => t.id === selectedTheme)?.name || 'Minimalist'}
            style={{ width: 32, height: 18, borderRadius: 4, border: '1px solid rgba(0,0,0,0.1)', objectFit: 'cover', flexShrink: 0 }}
          />
        </button>

        {/* Slide count pill */}
        <button
          onClick={() => setSlideCountOpen(true)}
          style={{ display: 'flex', alignItems: 'center', gap: 16, height: 40, padding: '0 16px', borderRadius: 58, background: 'white', border: 'none', cursor: 'pointer', fontSize: 14, color: '#323232', boxShadow: '0px 0px 0px 1px rgba(41,48,56,0.06), 0px 2px 4px rgba(41,48,56,0.03), 0px 6px 12px rgba(41,48,56,0.03)', transition: 'box-shadow 0.15s', whiteSpace: 'nowrap' }}
          onMouseEnter={e => e.currentTarget.style.boxShadow = '0px 0px 0px 1px rgba(41,48,56,0.02), 0px 4px 8px 0px rgba(41,48,56,0.05), 0px 12px 24px 0px rgba(41,48,56,0.05)'}
          onMouseLeave={e => e.currentTarget.style.boxShadow = '0px 0px 0px 1px rgba(41,48,56,0.06), 0px 2px 4px rgba(41,48,56,0.03), 0px 6px 12px rgba(41,48,56,0.03)'}
        >
          Slide count <span style={{ fontWeight: 600 }}>{slideCount}</span>
        </button>

        {/* Text density pill */}
        <button
          onClick={() => setTextDensityOpen(true)}
          style={{ display: 'flex', alignItems: 'center', gap: 16, height: 40, padding: '0 16px', borderRadius: 58, background: 'white', border: 'none', cursor: 'pointer', fontSize: 14, color: '#323232', boxShadow: '0px 0px 0px 1px rgba(41,48,56,0.06), 0px 2px 4px rgba(41,48,56,0.03), 0px 6px 12px rgba(41,48,56,0.03)', transition: 'box-shadow 0.15s', whiteSpace: 'nowrap' }}
          onMouseEnter={e => e.currentTarget.style.boxShadow = '0px 0px 0px 1px rgba(41,48,56,0.02), 0px 4px 8px 0px rgba(41,48,56,0.05), 0px 12px 24px 0px rgba(41,48,56,0.05)'}
          onMouseLeave={e => e.currentTarget.style.boxShadow = '0px 0px 0px 1px rgba(41,48,56,0.06), 0px 2px 4px rgba(41,48,56,0.03), 0px 6px 12px rgba(41,48,56,0.03)'}
        >
          Text density <span style={{ fontWeight: 600 }}>{textDensity}</span>
        </button>
        <div style={{ width: 1, height: 16, background: '#e5e7eb', margin: '0 8px' }} />

        {/* AI effort */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
          <span style={{ fontSize: 14, color: '#737373', whiteSpace: 'nowrap', fontFamily: "'Open Sans', sans-serif" }}>AI effort</span>
          <button
            onClick={() => setModeDropdownOpen(true)}
            style={{ display: 'flex', alignItems: 'center', gap: 6, background: 'none', border: 'none', cursor: 'pointer', padding: '0 8px', height: 28, borderRadius: 6, fontSize: 14, fontWeight: 600, color: '#464646', whiteSpace: 'nowrap', fontFamily: "'Open Sans', sans-serif" }}
            onMouseEnter={e => e.currentTarget.style.background = 'rgba(27,27,27,0.05)'}
            onMouseLeave={e => e.currentTarget.style.background = 'none'}
          >
            {mode}
            <svg width="10" height="6" viewBox="0 0 10 6" fill="none"><path d="M1 1l4 4 4-4" stroke="#464646" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/></svg>
          </button>
        </div>

        <div style={{ width: 1, height: 16, background: '#e5e7eb' }} />

        {/* Quit */}
        <button
          onClick={() => setConfirmDialog({
            title: 'Leave and lose your progress?',
            message: "You'll lose the work you've done. This cannot be undone.",
            confirmLabel: 'Leave',
            cancelLabel: 'Keep editing',
            onConfirm: () => { setConfirmDialog(null); resetFlow() },
          })}
          style={{
            display: 'flex', alignItems: 'center', gap: 6,
            padding: '0px 8px', height: 28,
            border: 'none', background: 'none', cursor: 'pointer', borderRadius: 6, flexShrink: 0,
            fontSize: 14, fontWeight: 600, color: '#464646', whiteSpace: 'nowrap',
            fontFamily: "'Open Sans', sans-serif",
          }}
          onMouseEnter={(e) => { e.currentTarget.style.background = 'rgba(27,27,27,0.05)' }}
          onMouseLeave={(e) => { e.currentTarget.style.background = 'none' }}
        >
          <svg width="12" height="12" viewBox="0 0 12 12" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M7.41393 5.99941L10.2444 8.82991L8.83021 10.2441L5.99971 7.41362L3.16991 10.2434L1.75569 8.82922L4.5855 5.99941L1.75569 3.1696L3.16991 1.75539L5.99971 4.5852L8.82883 1.75608L10.243 3.17029L7.41393 5.99941Z" fill="#464646"/>
          </svg>
          Quit
        </button>
      </div>
    </motion.div>
    <AnimatePresence>
      {modeDropdownOpen && (
        <AiEffortDialog
          selectedMode={mode}
          onSelect={setMode}
          onClose={() => setModeDropdownOpen(false)}
        />
      )}
    </AnimatePresence>
    {themeDialogOpen && (
      <ThemePickerDialog
        selectedTheme={selectedTheme}
        onSelect={(id) => { setSelectedTheme(id); setThemeDialogOpen(false) }}
        onClose={() => setThemeDialogOpen(false)}
      />
    )}
    {templateBrowserOpen && (
      <TemplateDialog
        onClose={() => setTemplateBrowserOpen(false)}
        onSelect={(id, t) => { setTemplateBrowserOpen(false); handleTemplateSwitch(id === 'ai-create' ? null : t) }}
        selectedOption={selectedTemplate?.id}
      />
    )}
    {slideCountOpen && (
      <SlideCountDialog
        slideCount={slideCount}
        onSelect={(val) => setSlideCount(val)}
        onClose={() => setSlideCountOpen(false)}
      />
    )}
    {textDensityOpen && (
      <TextDensityDialog
        textDensity={textDensity}
        onSelect={(val) => setTextDensity(val)}
        onClose={() => setTextDensityOpen(false)}
      />
    )}

    {/* Content - position:fixed so layout never changes during exit.
        Fades out when exiting to outline; clip-path fade for cancel. */}
    <motion.div
      initial={{ clipPath: clipStart, opacity: isRestoredChat ? 1 : 0, y: 0 }}
      animate={{
        clipPath: clipStart,
        opacity: isPresent && !exitingToOutline ? 1 : 0,
        y: exitingToOutline ? -12 : 0,
      }}
      transition={{
        clipPath: { duration: 0 },
        opacity: isRestoredChat
          ? { duration: 0 }
          : exitingToOutline
            ? { duration: 0.3, ease: ANIM_EASE }
            : isPresent
              ? { duration: 0.3, delay: 0.12 }
              : { duration: 0.2 },
        y: exitingToOutline ? { duration: 0.32, ease: ANIM_EASE } : { duration: 0 },
      }}
      style={{
        position: 'fixed',
        top: NAV_H,
        left: SIDEBAR_OFFSET,
        right: 0,
        bottom: 0,
        zIndex: 21,
        pointerEvents: isPresent ? 'auto' : 'none',
        display: 'flex',
        flexDirection: 'column',
        overflow: 'hidden',
      }}
    >
      {/* Scrollable message area */}
      <div ref={scrollAreaRef} style={{ flex: 1, minHeight: 0, overflowY: isPresent ? 'auto' : 'hidden', padding: '24px 32px 40px', position: 'relative' }}>
        <div style={{ maxWidth: 752, margin: '0 auto', paddingBottom: '70vh' }}>

          {/* Messages */}
          {messages.map((msg, i) => {
            if (mountMessageCountRef.current === null) mountMessageCountRef.current = messages.length
            const isInitial = i < mountMessageCountRef.current
            const delay = 0
            return (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.35, ease: [0.4, 0, 0.2, 1], delay }}
              {...(msg.role === 'user' ? { 'data-chat-msg': true } : { 'data-chat-ai-msg': true })}
              style={{ display: 'flex', justifyContent: msg.role === 'user' ? 'flex-end' : 'flex-start', marginBottom: 16 }}
            >
              {msg.role === 'user' ? (
                <div style={{ background: '#f0f0f0', borderRadius: '20px 20px 6px 20px', padding: '10px 18px', maxWidth: '56ch', fontSize: 14, color: '#323232' }}>
                  {msg.qaDisplay ? (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                      {msg.qaDisplay.map((pair, idx) => (
                        <div key={idx}>
                          <span style={{ fontWeight: 700 }}>{questionToLabel(pair.question)}:</span>{' '}
                          <span style={{ fontWeight: 400 }}>{pair.answer}</span>
                        </div>
                      ))}
                    </div>
                  ) : msg.content}
                </div>
              ) : (
                <div style={{ maxWidth: '56ch' }}>
                  <div style={{ fontSize: 14, lineHeight: '22px', color: '#323232', whiteSpace: 'pre-wrap' }}>{msg.content}</div>
                </div>
              )}
            </motion.div>
            )
          })}


          {/* Thinking indicator */}
          {thinking && initialAnimComplete && (
            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} style={{ display: 'flex', alignItems: 'center', gap: 16, marginBottom: 16 }}>
              <ThinkingIcon />
              <span style={{ fontSize: 14, color: '#999' }}>{thinkingStatus || 'Thinking'}</span>
            </motion.div>
          )}

          <div ref={chatEndRef} />
        </div>
      </div>

      {/* Scrim - covers the full chat area when questions or final card are active */}
      <AnimatePresence>
        {(questionsVisible && questions.length > 0) || finalCardVisible ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            style={{
              position: 'absolute',
              inset: 0,
              background: 'rgba(0,0,0,0.04)',
              pointerEvents: 'none',
              zIndex: 1,
            }}
          />
        ) : null}
      </AnimatePresence>

      {/* Question cards - sit in the input slot at the bottom */}
      <AnimatePresence>
        {questionsVisible && questions.length > 0 && (
          <motion.div
            ref={questionsFormRef}
            initial={{ opacity: 0, y: 10, scale: 0.99 }}
            animate={{ opacity: 1, y: 0, scale: 1, transition: { type: 'spring', stiffness: 380, damping: 22, mass: 0.8, opacity: { duration: 0.15 } } }}
            exit={{ opacity: 0, y: exitingToChat ? 0 : 8, transition: { duration: 0.18, ease: [0.4, 0, 0.2, 1] } }}
            style={{
              flexShrink: 0,
              padding: '40px 32px 26px',
              marginTop: -40,
              background: 'linear-gradient(to bottom, transparent, #F5F5F5 40px, #F5F5F5)',
              pointerEvents: 'auto',
              position: 'relative',
              zIndex: 2,
            }}
          >
            <div style={{
              position: 'absolute', top: -24, left: 32, right: 32,
              display: 'flex', justifyContent: 'center', alignItems: 'flex-end',
              height: 64, paddingBottom: 8,
              background: 'linear-gradient(to bottom, transparent 0%, #F5F5F5 55%)',
              pointerEvents: 'none',
            }}>
              <button
                onClick={handleBackToChat}
                onMouseEnter={(e) => e.currentTarget.style.background = 'rgba(27, 27, 27, 0.05)'}
                onMouseLeave={(e) => e.currentTarget.style.background = 'none'}
                onMouseDown={(e) => e.currentTarget.style.background = 'rgba(27, 27, 27, 0.1)'}
                onMouseUp={(e) => e.currentTarget.style.background = 'rgba(27, 27, 27, 0.05)'}
                style={{
                  display: 'flex', flexDirection: 'row', justifyContent: 'center', alignItems: 'center',
                  padding: '0px 12px', height: 24,
                  background: 'none', border: 'none', borderRadius: '6px',
                  fontFamily: "'Open Sans', sans-serif", fontStyle: 'normal', fontWeight: 600, fontSize: 14, lineHeight: '20px',
                  color: '#464646', cursor: 'pointer', whiteSpace: 'nowrap', pointerEvents: 'auto',
                }}
              >
                Back to chat
              </button>
            </div>
            <div style={{ maxWidth: 752, margin: '0 auto' }}>
              <InlineQuestionForm
                onBatch1Complete={handleBatch1Complete}
                progressRef={qProgressRef}
              />
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Final confirmation card */}
      <AnimatePresence>
        {finalCardVisible && (
          <motion.div
            initial={{ opacity: 0, y: 10, scale: 0.99 }}
            animate={{ opacity: 1, y: 0, scale: 1, transition: { type: 'spring', stiffness: 380, damping: 22, mass: 0.8, opacity: { duration: 0.15 } } }}
            exit={{ opacity: 0, y: exitingToChat ? 0 : 8, transition: { duration: 0.18, ease: [0.4, 0, 0.2, 1] } }}
            style={{ flexShrink: 0, padding: '40px 32px 26px', marginTop: -40, background: 'linear-gradient(to bottom, transparent, #F5F5F5 40px, #F5F5F5)', pointerEvents: 'auto', position: 'relative', zIndex: 2 }}
          >
            <div style={{
              position: 'absolute', top: -24, left: 32, right: 32,
              display: 'flex', justifyContent: 'center', alignItems: 'flex-end',
              height: 64, paddingBottom: 8,
              background: 'linear-gradient(to bottom, transparent 0%, #F5F5F5 55%)',
              pointerEvents: 'none',
            }}>
              <button
                onClick={() => { setCameFromFinalCard(true); handleBackToChat() }}
                onMouseEnter={(e) => e.currentTarget.style.background = 'rgba(27, 27, 27, 0.05)'}
                onMouseLeave={(e) => e.currentTarget.style.background = 'none'}
                onMouseDown={(e) => e.currentTarget.style.background = 'rgba(27, 27, 27, 0.1)'}
                onMouseUp={(e) => e.currentTarget.style.background = 'rgba(27, 27, 27, 0.05)'}
                style={{
                  display: 'flex', flexDirection: 'row', justifyContent: 'center', alignItems: 'center',
                  padding: '0px 12px', height: 24,
                  background: 'none', border: 'none', borderRadius: '6px',
                  fontFamily: "'Open Sans', sans-serif", fontStyle: 'normal', fontWeight: 600, fontSize: 14, lineHeight: '20px',
                  color: '#464646', cursor: 'pointer', whiteSpace: 'nowrap', pointerEvents: 'auto',
                }}
              >
                Back to chat
              </button>
            </div>
            <div style={{ maxWidth: 752, margin: '0 auto' }}>
              <FinalConfirmCard
                onShowPlan={handleShowPlan}
                onSkipToPlan={handleSkipToPlan}
                onMoreToAdd={handleMoreToAdd}
                onBackToQuestions={handleGoToQuestions}
                showBackToQuestions={!askedForNewDoc}
              />
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Input area - only shown before questions or final card appear */}
      {!questionsVisible && !finalCardVisible && !exitingToChat && !questionsExiting && <div style={{
        flexShrink: 0,
        padding: '40px 32px 38px',
        marginTop: -40,
        background: 'linear-gradient(to bottom, transparent, white 40px, white)',
        position: 'relative',
        pointerEvents: 'none',
      }}>
        {/* Buttons above chat input - absolutely positioned in the 40px top padding space */}
        {!isThinking && (cameFromFinalCard || (questions.length > 0 && questionsSeen)) && (
          <div style={{
            position: 'absolute', top: -24, left: 32, right: 32,
            display: 'flex', justifyContent: 'center', alignItems: 'flex-end', gap: 4,
            height: 64, paddingBottom: 8,
            background: 'linear-gradient(to bottom, transparent 0%, white 55%)',
            pointerEvents: 'none',
          }}>
            {cameFromFinalCard && (
              <button
                onClick={() => { setCameFromFinalCard(false); handleGoToQuestions() }}
                onMouseEnter={(e) => { e.currentTarget.style.background = 'rgba(27, 27, 27, 0.05)' }}
                onMouseLeave={(e) => { e.currentTarget.style.background = 'none' }}
                onMouseDown={(e) => { e.currentTarget.style.background = 'rgba(27, 27, 27, 0.1)' }}
                onMouseUp={(e) => { e.currentTarget.style.background = 'rgba(27, 27, 27, 0.05)' }}
                style={{
                  display: 'flex', flexDirection: 'row', justifyContent: 'center', alignItems: 'center',
                  padding: '0px 12px', height: 24,
                  background: 'none', border: 'none', borderRadius: '6px',
                  fontFamily: "'Open Sans', sans-serif", fontStyle: 'normal', fontWeight: 600, fontSize: 14, lineHeight: '20px',
                  color: '#464646', cursor: 'pointer', whiteSpace: 'nowrap', pointerEvents: 'auto',
                }}
              >
                Back to questions
              </button>
            )}
            {cameFromFinalCard && (
              <button
                onClick={() => { setCameFromFinalCard(false); setFinalCardVisible(true) }}
                onMouseEnter={(e) => { e.currentTarget.style.background = 'rgba(51, 85, 245, 0.08)' }}
                onMouseLeave={(e) => { e.currentTarget.style.background = 'none' }}
                onMouseDown={(e) => { e.currentTarget.style.background = 'rgba(51, 85, 245, 0.15)' }}
                onMouseUp={(e) => { e.currentTarget.style.background = 'rgba(51, 85, 245, 0.08)' }}
                style={{
                  display: 'flex', flexDirection: 'row', justifyContent: 'center', alignItems: 'center',
                  padding: '0px 12px', height: 24,
                  background: 'none', border: 'none', borderRadius: '6px',
                  fontFamily: "'Open Sans', sans-serif", fontStyle: 'normal', fontWeight: 600, fontSize: 14, lineHeight: '20px',
                  color: '#3355F5', cursor: 'pointer', whiteSpace: 'nowrap', pointerEvents: 'auto',
                }}
              >
                Proceed
              </button>
            )}
            {!cameFromFinalCard && questions.length > 0 && questionsSeen && (
              <button
                onClick={handleGoToQuestions}
                onMouseEnter={(e) => { e.currentTarget.style.background = 'rgba(27, 27, 27, 0.05)' }}
                onMouseLeave={(e) => { e.currentTarget.style.background = 'none' }}
                onMouseDown={(e) => { e.currentTarget.style.background = 'rgba(27, 27, 27, 0.1)' }}
                onMouseUp={(e) => { e.currentTarget.style.background = 'rgba(27, 27, 27, 0.05)' }}
                style={{
                  display: 'flex', flexDirection: 'row', justifyContent: 'center', alignItems: 'center',
                  padding: '0px 12px', height: 24,
                  background: 'none', border: 'none', borderRadius: '6px',
                  fontFamily: "'Open Sans', sans-serif", fontStyle: 'normal', fontWeight: 600, fontSize: 14, lineHeight: '20px',
                  color: '#464646', cursor: 'pointer', whiteSpace: 'nowrap', pointerEvents: 'auto',
                }}
              >
                Continue answering questions
              </button>
            )}
          </div>
        )}
        <div style={{ maxWidth: 752, margin: '0 auto', pointerEvents: 'auto' }}>
          <div style={{
            border: isFocused ? '1px solid #3355F5' : '1px solid #d4d4d4',
            borderRadius: 12,
            padding: '10px 12px',
            background: 'white',
            display: 'flex',
            flexDirection: 'column',
            gap: 6,
            transition: 'border-color 0.15s ease',
          }}>
            <textarea
              ref={chatInputRef}
              value={inputValue}
              onChange={(e) => e.target.value.length <= MAX_CHARS && setInputValue(e.target.value)}
              onKeyDown={handleKeyDown}
              onFocus={() => setIsFocused(true)}
              onBlur={() => setIsFocused(false)}
              rows={2}
              disabled={thinking}
              placeholder=""
              style={{ width: '100%', resize: 'none', outline: 'none', border: 'none', fontSize: 14, lineHeight: '19px', color: '#293038', background: 'transparent', fontFamily: 'inherit', opacity: thinking ? 0.5 : 1 }}
            />
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <button style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', width: 28, height: 28, borderRadius: 6, background: '#f0f0f0', border: 'none', cursor: 'pointer', color: '#888', flexShrink: 0 }}>
                  <Plus size={14} />
                </button>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <span style={{ fontSize: 11, color: '#bbb' }}>{inputValue.length} / {MAX_CHARS}</span>
                {thinking ? (
                  <button style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', width: 28, height: 28, borderRadius: 6, background: '#e8e8e8', border: 'none' }}>
                    <Square size={10} color="#888" fill="#888" />
                  </button>
                ) : (
                  <button
                    onClick={handleSubmit}
                    disabled={!inputValue.trim()}
                    style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', width: 28, height: 28, borderRadius: 6, background: inputValue.trim() ? '#3355F5' : '#e8e8e8', border: 'none', cursor: inputValue.trim() ? 'pointer' : 'default' }}
                  >
                    <ArrowUpIcon size={14} color={inputValue.trim() ? 'white' : '#aaa'} />
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>}
    </motion.div>
    {confirmDialog && (
      <ConfirmDialog
        title={confirmDialog.title}
        message={confirmDialog.message}
        confirmLabel={confirmDialog.confirmLabel}
        cancelLabel={confirmDialog.cancelLabel}
        onConfirm={confirmDialog.onConfirm}
        onCancel={() => setConfirmDialog(null)}
      />
    )}
    </>
  )
}

export default StepChat
