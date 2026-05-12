import { useState, useRef, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { ChevronUp, Plus, Layers, Image, LayoutTemplate } from 'lucide-react'
import { useDocument, STAGES } from '../../contexts/DocumentContext'
import { TemplafyIcon } from './TemplafyIcon'
import { MiniTemplateCard } from './MiniTemplateCard'

function questionToLabel(question) {
  let s = question
    .replace(/\s*[-–]\s*[^?]+\??$/, '')
    .replace(/\s*\([^)]*\)\??$/, '')
    .replace(/\?$/, '')
    .trim()
  const titledMatch = s.match(/^what should (?:the |this |a |an )?(.+?) be (titled|named|called)$/i)
  if (titledMatch) {
    const verbMap = { titled: 'title', named: 'name', called: 'name' }
    s = `${titledMatch[1]} ${verbMap[titledMatch[2].toLowerCase()] || titledMatch[2]}`
  } else {
    s = s
      .replace(/^what (is|are|was|were|will|would|could|should) (be )?(the |this |a |an |your |our )?/i, '')
      .replace(/^what\s+/i, '')
      .replace(/^when (is|does|did|will|should|would) (the |this |a |an |current )?/i, '')
      .replace(/^when\s+/i, '')
      .replace(/^who (is|are|was|were|will be) (the |this |a |an )?/i, '')
      .replace(/^who\s+/i, '')
      .replace(/^how (many|much|long|often) (\w+ )?(the |this |a |an )?/i, '')
      .replace(/^how\s+/i, '')
      .replace(/^which (of |the )?/i, '')
      .replace(/^(describe|provide|list|specify|name) (the |a |an |your )?/i, '')
      .replace(/^(is|are|was|were|does|do|did|should|would|could|will|has|have) (the |this |a |an )?/i, '')
      .replace(/^(the |this |a |an )\s*/i, '')
      .trim()
  }
  return s.charAt(0).toUpperCase() + s.slice(1)
}

const MAX_CHARS = 4000
const SIDEBAR_OFFSET = 88
const CARD_BOTTOM_OFFSET = 24
const MAX_HISTORY_HEIGHT = 400

// ── Segmented progress bar ──────────────────────────────────────────────────
function SegmentedBar({ progress, segments = 8 }) {
  const filled = Math.round((progress || 0) * segments)
  return (
    <div style={{ display: 'flex', gap: 3 }}>
      {Array.from({ length: segments }, (_, i) => (
        <div key={i} style={{
          flex: 1, height: 3, borderRadius: 2,
          background: i < filled ? '#4A61ED' : '#e5e7eb',
          transition: 'background 0.4s ease',
        }} />
      ))}
    </div>
  )
}

// ── Templafy spinner ────────────────────────────────────────────────────────
function TemplafySpinner({ size = 'sm' }) {
  const [w, h] = size === 'sm' ? [11, 20] : [13, 24]
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 19.37 36" style={{ width: w, height: h, flexShrink: 0, overflow: 'visible' }}>
      <style dangerouslySetInnerHTML={{ __html: `.fcso{animation:fcso 1.5s cubic-bezier(.4,0,.2,1) infinite;transform-origin:9.685px 18px}.fcsos{animation:fcso 1.5s cubic-bezier(.6,0,.2,1) infinite;transform-origin:9.685px 18px}.fcss{fill:currentColor;animation:fcsss 1.5s cubic-bezier(.4,0,.2,1) infinite}.fcsl{fill:currentColor;animation:fcsls 1.5s cubic-bezier(.4,0,.2,1) infinite}@keyframes fcso{0%{transform:rotate(0)}75%,100%{transform:rotate(180deg)}}@keyframes fcsss{0%{transform:rotate(0)}75%,100%{transform:rotate(360deg)}}@keyframes fcsls{0%{transform:rotate(0)}75%,100%{transform:rotate(180deg)}}` }} />
      <g className="fcsos"><path className="fcss" style={{ transformOrigin: '14.87px 24.81px' }} d="M13.76,21.64c-1.37,1.37-2.23,3.27-2.23,5.37v1.58h7.61v-9.16c-2.1,0-4,.85-5.38,2.22Z"/></g>
      <g className="fcso"><path className="fcsl" style={{ transformOrigin: '15.32px 8.29px' }} d="M11.5.21v8.73c0,4.21,3.42,7.62,7.64,7.62V7.83c0-4.21-3.42-7.62-7.64-7.62Z"/></g>
      <g className="fcsos"><path className="fcss" style={{ transformOrigin: '4.5px 11.17px' }} d="M5.62,14.34c1.37-1.37,2.23-3.27,2.23-5.37v-1.58H.24v9.16c2.1,0,4-.85,5.38-2.22Z"/></g>
      <g className="fcso"><path className="fcsl" style={{ transformOrigin: '4.05px 27.7px' }} d="M7.87,35.77v-8.73c0-4.21-3.42-7.62-7.64-7.62v8.73c0,4.21,3.42,7.62,7.64,7.62Z"/></g>
    </svg>
  )
}

const THEME_FOLDERS = { minimalist: 'Minimalist', colourful: 'Colourful', professional: 'Professional' }
const LAYOUT_SLIDE_INDICES = [2, 4, 6, 8, 10, 12]

export function FloatingChatCard() {
  const {
    stage, outlineMode, chatMessages, setChatMessages,
    documentType, progressInfo, selectedTemplate, startFinalizingRef,
    selectedSlide, setSelectedSlide, slideSections, updateSlide, selectedTheme,
    planChatOpen, setPlanChatOpen,
  } = useDocument()

  const historyHeight = Math.max(120, Math.min(MAX_HISTORY_HEIGHT, window.innerHeight - CARD_BOTTOM_OFFSET - 220 - 40))

  const [inputValue, setInputValue] = useState('')
  const [isFocused, setIsFocused] = useState(false)
  const [isThinking, setIsThinking] = useState(false)
  const [expanded, setExpanded] = useState(false)
  const [planCollapsed, setPlanCollapsed] = useState(false)
  // ready: false for first 550ms - card sits behind StepChat animation (lower z-index),
  // frozen (no internal animations). Flips to true when StepChat finishes morphing.
  const [ready, setReady] = useState(false)
  const messagesEndRef = useRef(null)
  const inputRef = useRef(null)

  // Slide detail editing state
  const [editTitle, setEditTitle] = useState('')
  const [editDescription, setEditDescription] = useState('')
  const [editVariant, setEditVariant] = useState(0)

  // Populate edit fields when a slide is selected
  useEffect(() => {
    if (selectedSlide) {
      const slide = slideSections?.[selectedSlide.sectionIndex]?.slides?.[selectedSlide.slideIndex]
      if (slide) {
        setEditTitle(slide.title)
        setEditDescription(slide.description || '')
        setEditVariant(slide.variant)
      }
      setExpanded(false)
    }
  }, [selectedSlide, slideSections])

  useEffect(() => {
    const tReady = setTimeout(() => setReady(true), 550)
    return () => clearTimeout(tReady)
  }, [])

  // ── Stage classification ────────────────────────────────────────────────
  const isOutline = stage === STAGES.OUTLINE || stage === STAGES.EDITOR
  const isAgentRunning = isOutline && outlineMode === 'loading'
  const isOutlineReady = isOutline && outlineMode !== 'loading'

  // ── Card title ──────────────────────────────────────────────────────────
  const cardTitle = isAgentRunning
    ? 'Agents are building your plan'
    : isOutlineReady
      ? 'Edit sections, slides and layouts'
      : 'Your document is being generated'

  // Scroll to latest message when expanded or messages change
  useEffect(() => {
    if (expanded && messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: 'smooth' })
    }
  }, [expanded, chatMessages.length])

  const handleSubmit = async () => {
    if (!inputValue.trim() || isThinking) return
    const msg = inputValue.trim()
    setInputValue('')

    setChatMessages(prev => [...prev, { id: String(Date.now()) + '-user', role: 'user', content: msg }])
    if (!expanded) setExpanded(true)

    setIsThinking(true)
    try {
      const res = await fetch('/api/process-message', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: msg,
          documentType: documentType || 'Presentation',
          formFields: [],
          currentAnswers: {},
          additionalContext: 'Plan editing phase. The user may request changes to the presentation structure or ask questions about the plan.',
          chatHistory: chatMessages.slice(-8).map(m => ({ role: m.role, content: m.content })),
        }),
      })
      const data = res.ok ? await res.json() : null
      const text = data?.chatResponse || data?.response || "Got it! I'll incorporate that into the plan."
      setChatMessages(prev => [...prev, { id: String(Date.now()) + '-ai', role: 'assistant', content: text }])
    } catch {
      setChatMessages(prev => [...prev, { id: String(Date.now()) + '-ai', role: 'assistant', content: "Noted - I'll incorporate that feedback." }])
    } finally {
      setIsThinking(false)
    }
  }

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey && inputValue.trim()) {
      e.preventDefault()
      handleSubmit()
    }
  }

  const themeFolder = THEME_FOLDERS[selectedTheme] || 'Minimalist'
  const activeSlide = selectedSlide
    ? slideSections?.[selectedSlide.sectionIndex]?.slides?.[selectedSlide.slideIndex]
    : null
  const showSlideDetail = isOutlineReady && !!activeSlide

  return (
    <div style={{
      position: 'fixed',
      bottom: CARD_BOTTOM_OFFSET,
      left: SIDEBAR_OFFSET,
      right: 0,
      // Stay behind StepChat (zIndex 20-22) while it's animating; step forward when ready
      zIndex: ready ? 40 : 15,
      pointerEvents: 'none',
      display: 'flex',
      alignItems: 'flex-end',
      justifyContent: 'center',
      paddingLeft: 32,
      paddingRight: 32,
    }}>
      <motion.div
        layout
        initial={{ opacity: 1 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.15, ease: [0.4, 0, 0.2, 1], layout: { duration: 0 } }}
        style={{
          width: '100%',
          maxWidth: 640,
          pointerEvents: 'auto',
          background: 'white',
          borderRadius: 16,
          border: '1px solid rgba(0,0,0,0.1)',
          boxShadow: '0 4px 24px rgba(0,0,0,0.08), 0 1px 4px rgba(0,0,0,0.04)',
          overflow: 'hidden',
        }}
      >
        {/* ── Header - hidden while agents are running, outline is ready, or slide is selected ── */}
        {!isAgentRunning && !isOutlineReady && !showSlideDetail && (
          <div
            onClick={() => setExpanded(e => !e)}
            style={{
              padding: '12px 14px',
              display: 'flex', alignItems: 'center', gap: 10,
              cursor: 'pointer', userSelect: 'none',
              borderBottom: expanded ? '1px solid rgba(0,0,0,0.07)' : 'none',
            }}
          >
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{
                fontSize: 13, fontWeight: 600, color: '#1a1a1a',
                overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
              }}>
                {cardTitle}
              </div>
            </div>
            <motion.div
              animate={{ rotate: expanded ? 180 : 0 }}
              transition={{ duration: 0.2, ease: [0.4, 0, 0.2, 1] }}
              style={{ display: 'flex', flexShrink: 0, color: '#888' }}
            >
              <ChevronUp size={16} />
            </motion.div>
          </div>
        )}

        {/* ── Expanded: scrollable chat history ── */}
        <AnimatePresence initial={false}>
          {expanded && !showSlideDetail && (
            <motion.div
              key="history"
              initial={{ height: 0 }}
              animate={{ height: historyHeight }}
              exit={{ height: 0 }}
              transition={{ duration: 0.28, ease: [0.4, 0, 0.2, 1] }}
              style={{ overflow: 'hidden' }}
            >
              <div style={{
                height: historyHeight,
                overflowY: 'auto',
                padding: '12px 14px 8px',
                display: 'flex',
                flexDirection: 'column',
                borderBottom: '1px solid rgba(0,0,0,0.07)',
              }}>
                {chatMessages.length === 0 && !selectedTemplate && (
                  <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <span style={{ fontSize: 13, color: '#bbb' }}>No messages yet</span>
                  </div>
                )}
                {selectedTemplate && (
                  <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: 16 }}>
                    <MiniTemplateCard template={selectedTemplate} />
                  </div>
                )}
                {chatMessages.filter((msg, i) => !(selectedTemplate && i === 0 && msg.role === 'user')).map((msg) => (
                  <div key={msg.id} style={{ display: 'flex', justifyContent: msg.role === 'user' ? 'flex-end' : 'flex-start', marginBottom: 16 }}>
                    {msg.role === 'user' ? (
                      <div style={{ background: '#f0f0f0', borderRadius: '20px 20px 6px 20px', padding: '10px 18px', maxWidth: '70%', fontSize: 14, color: '#323232' }}>
                        {msg.qaDisplay ? (
                          <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                            {msg.qaDisplay.map((pair, idx) => (
                              <div key={idx}>
                                <span style={{ fontWeight: 600 }}>{questionToLabel(pair.question)}:</span>{' '}
                                <span>{pair.answer}</span>
                              </div>
                            ))}
                          </div>
                        ) : msg.content}
                      </div>
                    ) : (
                      <div style={{ maxWidth: '85%' }}>
                        <div style={{ fontSize: 14, lineHeight: '22px', color: '#323232', whiteSpace: 'pre-wrap' }}>{msg.content}</div>
                      </div>
                    )}
                  </div>
                ))}
                {isThinking && (
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '2px 0', marginBottom: 16 }}>
                    <TemplafySpinner />
                    <span style={{ fontSize: 14, color: '#323232' }}>Thinking…</span>
                  </div>
                )}
                <div ref={messagesEndRef} />
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* ── Slide detail view ── */}
        <AnimatePresence>
          {showSlideDetail && (
            <motion.div
              key="slide-detail"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              style={{ padding: '12px 14px 14px', borderTop: expanded ? 'none' : '1px solid rgba(0,0,0,0.07)' }}
            >
              {/* Header row */}
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
                <span style={{ fontSize: 13, fontWeight: 600, color: '#1a1a1a' }}>Edit slide</span>
                <button
                  onClick={() => setSelectedSlide(null)}
                  style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', width: 24, height: 24, borderRadius: 6, background: '#f0f0f0', border: 'none', cursor: 'pointer', color: '#555' }}
                >
                  <Plus size={14} style={{ transform: 'rotate(45deg)' }} />
                </button>
              </div>

              {/* Thumbnail */}
              <div style={{ borderRadius: 6, overflow: 'hidden', border: '1px solid #e5e5e5', aspectRatio: '16/9', marginBottom: 12 }}>
                <img
                  src={`/themes/${themeFolder}/Slide${activeSlide.slideIndex}.jpeg`}
                  alt={activeSlide.title}
                  style={{ display: 'block', width: '100%', height: '100%', objectFit: 'cover' }}
                />
              </div>

              {/* Title input */}
              <div style={{ marginBottom: 8 }}>
                <div style={{ fontSize: 11, fontWeight: 600, color: '#888', marginBottom: 4, textTransform: 'uppercase', letterSpacing: '0.05em' }}>Slide title</div>
                <input
                  value={editTitle}
                  onChange={e => setEditTitle(e.target.value)}
                  style={{
                    width: '100%', boxSizing: 'border-box',
                    border: '1px solid #d4d4d4', borderRadius: 8, padding: '7px 10px',
                    fontSize: 13, color: '#293038', outline: 'none', fontFamily: 'inherit',
                  }}
                  onFocus={e => e.target.style.borderColor = '#3355F5'}
                  onBlur={e => e.target.style.borderColor = '#d4d4d4'}
                />
              </div>

              {/* Content brief */}
              <div style={{ marginBottom: 12 }}>
                <div style={{ fontSize: 11, fontWeight: 600, color: '#888', marginBottom: 4, textTransform: 'uppercase', letterSpacing: '0.05em' }}>Content brief</div>
                <textarea
                  value={editDescription}
                  onChange={e => setEditDescription(e.target.value)}
                  rows={2}
                  placeholder="Describe what this slide should cover…"
                  style={{
                    width: '100%', boxSizing: 'border-box', resize: 'none',
                    border: '1px solid #d4d4d4', borderRadius: 8, padding: '7px 10px',
                    fontSize: 13, color: '#293038', outline: 'none', fontFamily: 'inherit',
                  }}
                  onFocus={e => e.target.style.borderColor = '#3355F5'}
                  onBlur={e => e.target.style.borderColor = '#d4d4d4'}
                />
              </div>

              {/* Layout picker */}
              <div style={{ marginBottom: 14 }}>
                <div style={{ fontSize: 11, fontWeight: 600, color: '#888', marginBottom: 6, textTransform: 'uppercase', letterSpacing: '0.05em' }}>Layout</div>
                <div style={{ display: 'flex', gap: 6 }}>
                  {LAYOUT_SLIDE_INDICES.map((imgIdx, v) => (
                    <div
                      key={v}
                      onClick={() => setEditVariant(v)}
                      style={{
                        flex: 1, borderRadius: 4, overflow: 'hidden', cursor: 'pointer',
                        border: editVariant === v ? '2px solid #3355F5' : '2px solid transparent',
                        aspectRatio: '16/9',
                        transition: 'border-color 0.15s',
                      }}
                    >
                      <img
                        src={`/themes/${themeFolder}/Slide${imgIdx}.jpeg`}
                        alt={`Layout ${v + 1}`}
                        style={{ display: 'block', width: '100%', height: '100%', objectFit: 'cover' }}
                      />
                    </div>
                  ))}
                </div>
              </div>

              {/* Done button */}
              <button
                onClick={() => {
                  updateSlide(selectedSlide.sectionIndex, selectedSlide.slideIndex, {
                    title: editTitle,
                    description: editDescription,
                    variant: editVariant,
                  })
                  setSelectedSlide(null)
                }}
                style={{
                  width: '100%', padding: '9px 0', borderRadius: 8,
                  background: '#3355F5', color: 'white', border: 'none',
                  fontSize: 13, fontWeight: 600, cursor: 'pointer',
                }}
              >
                Done
              </button>
            </motion.div>
          )}
        </AnimatePresence>

        {/* ── Bottom section ── */}
        {!showSlideDetail && (
        <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center', position: 'relative' }}>
          {!ready ? (
            /* Frozen skeleton - no CSS animations running while card is behind StepChat */
            <div style={{ padding: '16px 14px', display: 'flex', flexDirection: 'column', gap: 8 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <div style={{ width: 32, height: 32, borderRadius: 8, background: '#f3f4f6', flexShrink: 0 }} />
                <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 6 }}>
                  <div style={{ height: 8, borderRadius: 4, background: '#e5e7eb', width: '55%' }} />
                  <div style={{ height: 8, borderRadius: 4, background: '#f3f4f6', width: '35%' }} />
                </div>
              </div>
              <div style={{ display: 'flex', gap: 3 }}>
                {Array.from({ length: 8 }, (_, i) => (
                  <div key={i} style={{ flex: 1, height: 3, borderRadius: 2, background: '#f3f4f6' }} />
                ))}
              </div>
            </div>
          ) : (
          <AnimatePresence mode="wait">
            {isOutlineReady && planChatOpen ? (
              /* Plan edit chat */
              <motion.div
                key="plan-chat"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.18 }}
              >
                {/* Header */}
                <div style={{ padding: '14px 14px 12px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderBottom: '1px solid rgba(0,0,0,0.07)' }}>
                  <span style={{ fontSize: 13, fontWeight: 600, color: '#1a1a1a' }}>Edit plan</span>
                  <button
                    onClick={() => setPlanChatOpen(false)}
                    style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', width: 24, height: 24, borderRadius: 6, border: 'none', background: 'none', cursor: 'pointer', color: '#888', padding: 0 }}
                  >
                    <Plus size={16} style={{ transform: 'rotate(45deg)' }} />
                  </button>
                </div>
                {/* Chat history */}
                <div ref={messagesEndRef} style={{ maxHeight: 260, overflowY: 'auto', padding: '10px 14px', display: 'flex', flexDirection: 'column', gap: 8 }}>
                  {chatMessages.filter(m => m.role === 'user' || m.role === 'assistant').slice(-12).map((m, i) => (
                    <div key={i} style={{
                      alignSelf: m.role === 'user' ? 'flex-end' : 'flex-start',
                      maxWidth: '80%',
                      background: m.role === 'user' ? '#3355F5' : '#f3f4f6',
                      color: m.role === 'user' ? 'white' : '#1a1a1a',
                      borderRadius: m.role === 'user' ? '12px 12px 2px 12px' : '12px 12px 12px 2px',
                      padding: '8px 12px',
                      fontSize: 13,
                      lineHeight: '18px',
                    }}>
                      {m.content}
                    </div>
                  ))}
                  {isThinking && (
                    <div style={{ alignSelf: 'flex-start', background: '#f3f4f6', borderRadius: '12px 12px 12px 2px', padding: '8px 12px' }}>
                      <TemplafySpinner size="sm" />
                    </div>
                  )}
                </div>
                {/* Input */}
                <div style={{ padding: '10px 14px 14px', borderTop: '1px solid rgba(0,0,0,0.07)', display: 'flex', gap: 8, alignItems: 'flex-end' }}>
                  <textarea
                    value={inputValue}
                    onChange={e => setInputValue(e.target.value)}
                    onKeyDown={handleKeyDown}
                    placeholder="Describe what you'd like to change…"
                    rows={2}
                    style={{
                      flex: 1, resize: 'none', border: '1px solid rgba(0,0,0,0.12)', borderRadius: 8,
                      padding: '8px 10px', fontSize: 13, lineHeight: '18px', color: '#1a1a1a',
                      outline: 'none', fontFamily: 'inherit', background: '#fafafa',
                    }}
                  />
                  <button
                    onClick={handleSubmit}
                    disabled={!inputValue.trim() || isThinking}
                    style={{
                      width: 32, height: 32, borderRadius: 8, border: 'none', flexShrink: 0,
                      background: inputValue.trim() ? '#3355F5' : '#e5e7eb',
                      color: inputValue.trim() ? 'white' : '#aaa',
                      display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: inputValue.trim() ? 'pointer' : 'default',
                    }}
                  >
                    <svg width="14" height="14" viewBox="0 0 14 14" fill="none"><path d="M7 12V2M7 2L2 7M7 2L12 7" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/></svg>
                  </button>
                </div>
              </motion.div>
            ) : isAgentRunning ? (
              /* Agent loader - fades in after entrance animation */
              <motion.div
                key="agent"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.3, ease: [0.4, 0, 0.2, 1] }}
                style={{ height: 160, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}
              >
                {/* Title row with chevron */}
                <div
                  onClick={() => setExpanded(e => !e)}
                  style={{ padding: '24px 32px 0', display: 'flex', alignItems: 'center', justifyContent: 'space-between', cursor: 'pointer', userSelect: 'none' }}
                >
                  <span style={{ fontFamily: 'Garant, "Google Sans", "Plus Jakarta Sans", sans-serif', fontSize: 20, fontWeight: 700, color: '#323232', lineHeight: '25px', letterSpacing: '0.008em' }}>
                    {progressInfo?.agentName || 'Building your plan'}
                  </span>
                  <motion.div
                    animate={{ rotate: expanded ? 180 : 0 }}
                    transition={{ duration: 0.2, ease: [0.4, 0, 0.2, 1] }}
                    style={{ display: 'flex', flexShrink: 0, color: '#888' }}
                  >
                    <ChevronUp size={16} />
                  </motion.div>
                </div>
                {/* Divider */}
                <div style={{ height: 1, background: '#DFDFDF', margin: '16px 32px 0' }} />
                {/* Status row */}
                <div style={{ padding: '16px 32px 0', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <TemplafySpinner size="sm" />
                    <span style={{ fontFamily: "'Open Sans', sans-serif", fontSize: 16, fontWeight: 600, color: '#464646' }}>
                      {progressInfo?.statusText || 'In progress...'}
                    </span>
                  </div>
                  <span style={{ fontFamily: "'Open Sans', sans-serif", fontSize: 16, fontWeight: 600, color: '#BABABA' }}>
                    Please wait
                  </span>
                </div>
                {/* Pill progress bar */}
                <div style={{ padding: '16px 32px' }}>
                <div style={{ overflow: 'hidden', display: 'flex', gap: 4 }}>
                  {Array.from({ length: 100 }, (_, i) => {
                    const filled = Math.round((progressInfo?.progress || 0) * 100)
                    return (
                      <div key={i} style={{
                        width: 4, height: 16, borderRadius: 20, flexShrink: 0,
                        background: i < filled ? '#4A61ED' : '#DFDFDF',
                        transition: 'background 0.4s ease',
                      }} />
                    )
                  })}
                </div>
                </div>
              </motion.div>
            ) : isOutlineReady ? (
              /* Review the plan card */
              <motion.div
                key="outline-ready"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.2, ease: [0.4, 0, 0.2, 1] }}
              >
                {planCollapsed ? (
                  /* Collapsed bar */
                  <div style={{ padding: '14px 24px', display: 'flex', alignItems: 'center', gap: 12 }}>
                    <span style={{ flex: 1, fontFamily: 'Garant, "Google Sans", "Plus Jakarta Sans", sans-serif', fontSize: 16, fontWeight: 700, color: '#323232' }}>
                      Review the plan
                    </span>
                    <button
                      onClick={() => startFinalizingRef?.current?.()}
                      style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '7px 14px', borderRadius: 8, background: '#3355F5', color: 'white', border: 'none', fontSize: 13, fontWeight: 600, cursor: 'pointer', flexShrink: 0 }}
                    >
                      Build presentation
                    </button>
                    <button
                      onClick={() => setPlanCollapsed(false)}
                      style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', width: 28, height: 28, borderRadius: 6, border: 'none', background: 'none', cursor: 'pointer', color: '#888', flexShrink: 0 }}
                    >
                      <ChevronUp size={16} />
                    </button>
                  </div>
                ) : (
                  /* Full view */
                  <>
                    {/* Header */}
                    <div style={{ padding: '24px 32px 0', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                      <span style={{ fontFamily: 'Garant, "Google Sans", "Plus Jakarta Sans", sans-serif', fontSize: 20, fontWeight: 700, color: '#323232', lineHeight: '25px', letterSpacing: '0.008em' }}>
                        Review the plan
                      </span>
                      <button
                        onClick={() => setPlanCollapsed(true)}
                        style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', width: 28, height: 28, borderRadius: 6, border: 'none', background: 'none', cursor: 'pointer', color: '#888', flexShrink: 0 }}
                      >
                        <motion.div
                          animate={{ rotate: 0 }}
                          style={{ display: 'flex' }}
                        >
                          <ChevronUp size={16} style={{ transform: 'rotate(180deg)' }} />
                        </motion.div>
                      </button>
                    </div>

                    {/* Three action tiles */}
                    <div style={{ padding: '16px 32px' }}>
                      <div style={{ background: '#FAFAFA', borderRadius: 12, padding: '16px 12px', display: 'flex', gap: 8, border: '1px solid #DFDFDF' }}>
                        {[
                          {
                            icon: <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M21 11.3592V8.06568C21 5.62352 19.4792 3.89844 17.0351 3.89844H6.96486C4.52757 3.89844 3 5.62352 3 8.06568V14.6527C3 17.0949 4.52076 18.82 6.96486 18.82H10.2915" stroke="#555" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/><path d="M3 9.19352H21" stroke="#555" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/><path fillRule="evenodd" clipRule="evenodd" d="M15.8835 19.9735L15.1761 20.0922C14.6595 20.1788 14.2022 19.7477 14.2586 19.2253L14.3374 18.4965C14.3754 18.1443 14.5223 17.8125 14.7587 17.5488L17.8392 14.1862C18.2031 13.7931 18.818 13.7688 19.2111 14.1337L19.861 14.735C20.2541 15.0989 20.2784 15.7128 19.9136 16.1069L16.8672 19.4315C16.6103 19.7186 16.2639 19.9102 15.8835 19.9735Z" stroke="#555" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/></svg>,
                            label: 'Add or edit sections',
                          },
                          {
                            icon: <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path fillRule="evenodd" clipRule="evenodd" d="M18.8052 3.87473L15.1851 7.82603C15.0137 8.02 14.9062 8.26276 14.8776 8.52009C14.8775 8.52042 14.8776 8.51976 14.8776 8.52009L14.7853 9.37789C14.7723 9.49842 14.8779 9.59742 14.9964 9.57755L15.8284 9.43839C16.1074 9.39169 16.3625 9.25083 16.5506 9.04023L16.5569 9.0332L20.1429 5.11944L20.1462 5.1158C20.2922 4.95862 20.284 4.71072 20.124 4.56237C20.1239 4.56235 20.124 4.56239 20.124 4.56237L19.3598 3.85463C19.3598 3.85455 19.3599 3.85472 19.3598 3.85463C19.2006 3.70769 18.9526 3.7169 18.8052 3.87473ZM17.7038 2.85643C18.4146 2.08928 19.6115 2.04457 20.378 2.75314L21.1432 3.46188C21.9086 4.17097 21.9575 5.36727 21.2474 6.13435L17.6658 10.0434C17.2511 10.5058 16.6904 10.815 16.076 10.9178L15.2445 11.0569C15.2444 11.0569 15.2446 11.0569 15.2445 11.0569C14.1451 11.2411 13.1747 10.3245 13.2939 9.21744C13.2939 9.21748 13.2939 9.21739 13.2939 9.21744L13.3863 8.3584L13.3865 8.35619C13.4493 7.7885 13.687 7.25276 14.0681 6.82492L14.0751 6.81704L17.7038 2.85643Z" fill="#555"/><path fillRule="evenodd" clipRule="evenodd" d="M6.89203 14.208C6.89203 14.6222 7.22781 14.958 7.64203 14.958H13.0341C13.4483 14.958 13.7841 14.6222 13.7841 14.208C13.7841 13.7938 13.4483 13.458 13.0341 13.458H7.64203C7.22781 13.458 6.89203 13.7938 6.89203 14.208ZM6.84619 10.3306C6.84619 10.7448 7.18198 11.0806 7.59619 11.0806H10.5138C10.928 11.0806 11.2638 10.7448 11.2638 10.3306C11.2638 9.91641 10.928 9.58062 10.5138 9.58062H7.59619C7.18198 9.58062 6.84619 9.91641 6.84619 10.3306Z" fill="#555"/><path fillRule="evenodd" clipRule="evenodd" d="M2.25 9.17578C2.25 6.00014 4.82436 3.42578 8 3.42578H12C12.4142 3.42578 12.75 3.76157 12.75 4.17578C12.75 4.58999 12.4142 4.92578 12 4.92578H8C5.65279 4.92578 3.75 6.82857 3.75 9.17578V18.8242C3.75 18.9623 3.86193 19.0742 4 19.0742H16C18.3472 19.0742 20.25 17.1714 20.25 14.8242V11.1758C20.25 10.7616 20.5858 10.4258 21 10.4258C21.4142 10.4258 21.75 10.7616 21.75 11.1758V14.8242C21.75 17.9998 19.1756 20.5742 16 20.5742H4C3.0335 20.5742 2.25 19.7907 2.25 18.8242V9.17578Z" fill="#555"/></svg>,
                            label: 'Refine planned slide content',
                          },
                          {
                            icon: <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path fillRule="evenodd" clipRule="evenodd" d="M3.7402 3.89737C4.72468 2.84117 6.12669 2.25 7.78216 2.25H16.2169C17.8762 2.25 19.2788 2.84084 20.2629 3.89765C21.2413 4.94841 21.75 6.39889 21.75 8.02638V15.9736C21.75 17.6011 21.2413 19.0516 20.2627 20.1024C19.2785 21.1592 17.8756 21.75 16.2159 21.75H7.78216C6.1228 21.75 4.72038 21.1591 3.73657 20.1023C2.75842 19.0515 2.25 17.601 2.25 15.9736V8.02638C2.25 6.39806 2.76117 4.94771 3.7402 3.89737ZM4.83745 4.92012C4.16024 5.64666 3.75 6.70951 3.75 8.02638V15.9736C3.75 17.2914 4.15861 18.3541 4.83451 19.0802C5.50475 19.8003 6.49341 20.25 7.78216 20.25H16.2159C17.5052 20.25 18.4944 19.8002 19.165 19.0801C19.8412 18.354 20.25 17.2913 20.25 15.9736V8.02638C20.25 6.70868 19.8412 5.64597 19.1651 4.91984C18.4946 4.19975 17.5056 3.75 16.2169 3.75H7.78216C6.49828 3.75 5.50921 4.19943 4.83745 4.92012Z" fill="#555"/><path fillRule="evenodd" clipRule="evenodd" d="M10.7968 12.4231C11.0889 12.7168 11.0876 13.1917 10.7939 13.4838L10.3315 13.9436H15.305C15.7192 13.9436 16.055 14.2794 16.055 14.6936C16.055 15.1078 15.7192 15.4436 15.305 15.4436H10.3315L10.7939 15.9034C11.0876 16.1955 11.0889 16.6704 10.7968 16.9641C10.5048 17.2578 10.0299 17.2591 9.73617 16.967L7.98482 15.2254C7.84326 15.0846 7.76367 14.8932 7.76367 14.6936C7.76367 14.4939 7.84326 14.3026 7.98482 14.1618L9.73617 12.4202C10.0299 12.1281 10.5048 12.1294 10.7968 12.4231Z" fill="#555"/><path fillRule="evenodd" clipRule="evenodd" d="M13.2072 7.03752C13.4993 6.74383 13.9742 6.74254 14.2679 7.03464L16.0195 8.77677C16.161 8.91757 16.2406 9.109 16.2406 9.30865C16.2405 9.50831 16.1609 9.69971 16.0193 9.84046L14.2677 11.5816C13.9739 11.8736 13.4991 11.8722 13.207 11.5784C12.915 11.2846 12.9165 10.8097 13.2102 10.5177L13.6722 10.0585H8.70117C8.28696 10.0585 7.95117 9.72275 7.95117 9.30854C7.95117 8.89433 8.28696 8.55854 8.70117 8.55854H13.673L13.2101 8.09817C12.9164 7.80607 12.9151 7.3312 13.2072 7.03752Z" fill="#555"/></svg>,
                            label: 'Define layouts for any planned slide',
                          },
                        ].map(({ icon, label }) => (
                          <div key={label} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8, padding: '10px 6px', textAlign: 'center' }}>
                            {icon}
                            <span style={{ fontFamily: "'Open Sans', sans-serif", fontSize: 13, color: '#464646', lineHeight: '18px' }}>{label}</span>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Footer */}
                    <div style={{ padding: '0 32px 24px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 12 }}>
                      <span style={{ fontFamily: "'Open Sans', sans-serif", fontSize: 13, color: '#888' }}>When everything looks right:</span>
                      <button
                        onClick={() => startFinalizingRef?.current?.()}
                        style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '8px 16px', borderRadius: 8, background: '#3355F5', color: 'white', border: 'none', fontSize: 13, fontWeight: 600, cursor: 'pointer', flexShrink: 0 }}
                      >
                        Build presentation
                      </button>
                    </div>
                  </>
                )}
              </motion.div>
            ) : (
              /* Creating - spinner + status */
              <motion.div
                key="creating"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.2 }}
                style={{ padding: '0 14px', display: 'flex', alignItems: 'center', gap: 10 }}
              >
                <div style={{
                  width: 32, height: 32, borderRadius: 8,
                  background: '#f3f4f6',
                  display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
                }}>
                  <TemplafySpinner size="md" />
                </div>
                <div style={{ fontSize: 13, color: '#888' }}>Generating your document…</div>
              </motion.div>
            )}
          </AnimatePresence>
          )}
        </div>
        )}

      </motion.div>
    </div>
  )
}
