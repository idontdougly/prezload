import { useState, useRef, useEffect, useCallback } from 'react'
import { motion } from 'framer-motion'
import { Plus, X, Minimize2, Maximize2, MessageSquare, Loader2 } from 'lucide-react'
import { CheckIcon } from '../icons/CheckIcon'
import { ArrowUpIcon } from '../icons/ArrowUpIcon'
import { TemplafyMark } from '../icons/DocflowLoader'
import { CardMorphGuy } from '../landing/CardMorphGuy'
import { getTemplateAppearance } from '../../utils/morphShapes'

/**
 * Chat bubble - renders a single user or assistant message.
 */
function ChatBubble({ message }) {
  const isUser = message.role === 'user'

  // Doc-selection mini card
  if (message.type === 'doc-selection') {
    return (
      <motion.div
        initial={{ opacity: 0, y: 5 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex justify-end"
      >
        <div style={{
          display: 'flex', alignItems: 'center', gap: 8,
          background: 'white', border: '1px solid rgba(0,0,0,0.08)',
          borderRadius: 12, padding: '7px 12px 7px 7px',
          boxShadow: '0 1px 4px rgba(0,0,0,0.06)',
        }}>
          {message.template ? (() => {
            const { color, shapeIndex } = getTemplateAppearance(message.template)
            return (
              <div style={{ width: 22, height: 22, flexShrink: 0, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <CardMorphGuy color={color} shapeIndex={shapeIndex} size={22} />
              </div>
            )
          })() : (
            <div style={{ width: 22, height: 22, borderRadius: 6, background: '#3355F5', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <TemplafyMark size={12} color="white" />
            </div>
          )}
          <span style={{ fontSize: 13, fontWeight: 600, color: '#323232' }}>
            {message.template ? message.template.name : 'Create with AI'}
          </span>
        </div>
      </motion.div>
    )
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 5 }}
      animate={{ opacity: 1, y: 0 }}
      className={`flex ${isUser ? 'justify-end' : 'justify-start'}`}
    >
      <div
        className={`
          max-w-[85%] px-3 py-2 rounded-2xl text-sm
          ${isUser
            ? 'bg-action-blue text-white rounded-br-md'
            : 'bg-gray-100 text-text-high rounded-bl-md'
          }
        `}
      >
        {message.content}
      </div>
    </motion.div>
  )
}

/**
 * Unified ChatCard component used across all flow steps.
 *
 * Props:
 *  - messages          Array<{ id, role, content }>
 *  - inputValue        Controlled input value
 *  - onInputChange     (value) => void
 *  - onSubmit          () => void
 *  - isProcessing      Show "Thinking..." indicator
 *  - thinkingPhase     Show orbital loader + "Thinking" in the header
 *  - placeholder       Input placeholder text
 *
 *  - title             Header title text (default: "What do you want to create?")
 *  - onDismiss         If provided, shows an X button that calls this
 *  - collapsible       If true, header is click-to-expand/collapse
 *  - defaultExpanded   Initial expanded state (default: true)
 *  - messageBadge      Show message count badge in header
 *
 *  - onInputFocus      Called when textarea gains focus
 *  - onInputBlur       Called when textarea loses focus
 *  - onKeyDown         Extra keydown handler (e.g. for arrow nav)
 *  - inputActive       Whether the input is focused (controls border color)
 *
 *  - children          Rendered between messages and input (e.g. TemplateSuggestions)
 *  - insertChildrenAfterIndex  If set, messages up to this index render before children,
 *                               remaining messages render after children
 */
export function ChatCard({
  messages = [],
  inputValue = '',
  onInputChange,
  onSubmit,
  isProcessing = false,
  thinkingPhase = false,
  processingStatus = '',
  processingSteps = [],
  placeholder = 'Describe the document you need...',

  title,
  collapsedTitle,
  thinkingTitle,
  headerDetail,
  onDismiss,
  collapsible = false,
  defaultExpanded = true,
  messageBadge = false,
  onExpandedChange,
  forceExpand,
  forceCollapse,

  onInputFocus,
  onInputBlur,
  onKeyDown,
  inputActive = false,
  showTypeahead = false,
  animatedBorder = false,
  highlightSubmit = false,

  children,
  insertChildrenAfterIndex,
  fillHeight = false,
  onClear,
  keepInputOnCollapse = false,
  bare = false,
}) {
  const [expanded, setExpanded] = useState(defaultExpanded)
  useEffect(() => {
    if (forceExpand) { setExpanded(true); onExpandedChange?.(true) }
  }, [forceExpand]) // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    if (forceCollapse) { setExpanded(false); onExpandedChange?.(false) }
  }, [forceCollapse]) // eslint-disable-line react-hooks/exhaustive-deps
  const [submitExpanded, setSubmitExpanded] = useState(false)
  const submitTimerRef = useRef(null)
  const suppressMarkRef = useRef(false)
  const [, forceUpdate] = useState(0)
  const inputRef = useRef(null)
  const chatEndRef = useRef(null)
  const titleRef = useRef(null)
  const idleTimerRef = useRef(null)
  const titleContentRef = useRef(null)
  const markRef = useRef(null)
  const prevHighlightRef = useRef(false)

  useEffect(() => {
    if (highlightSubmit && !prevHighlightRef.current) {
      setSubmitExpanded(true)
      if (submitTimerRef.current) clearTimeout(submitTimerRef.current)
      submitTimerRef.current = setTimeout(() => setSubmitExpanded(false), 2500)
    }
    prevHighlightRef.current = highlightSubmit
    return () => { if (submitTimerRef.current) clearTimeout(submitTimerRef.current) }
  }, [highlightSubmit])

  // Idle typing detection - directly mutates DOM nodes, no re-renders
  // Clear any stale DOM mutation whenever React re-renders the title
  if (thinkingPhase || isProcessing) {
    clearTimeout(idleTimerRef.current)
    titleContentRef.current = null
  }

  // Reset idle overlay and mark back to default state
  const resetIdleState = useCallback(() => {
    clearTimeout(idleTimerRef.current)
    if (titleRef.current) {
      const overlay = titleRef.current.querySelector('.title-overlay')
      const content = titleRef.current.querySelector('.title-content')
      if (overlay) overlay.style.opacity = '0'
      if (content) content.style.opacity = '1'
    }
    if (markRef.current) {
      const s = markRef.current.querySelector('.mark-static')
      const p = markRef.current.querySelector('.mark-playful')
      if (s) s.style.display = ''
      if (p) p.style.display = 'none'
    }
    titleContentRef.current = null
  }, [])

  useEffect(() => {
    clearTimeout(idleTimerRef.current)
    // Restore static mark on keystroke
    if (markRef.current) {
      const s = markRef.current.querySelector('.mark-static')
      const p = markRef.current.querySelector('.mark-playful')
      if (s) s.style.display = ''
      if (p) p.style.display = 'none'
    }
    // Only run idle detection when actively typing, not processing
    if (!titleRef.current || inputValue.trim().length < 3 || thinkingPhase || isProcessing) {
      resetIdleState()
      return
    }
    idleTimerRef.current = setTimeout(() => {
      if (titleRef.current && !thinkingPhase && !isProcessing) {
        const overlay = titleRef.current.querySelector('.title-overlay')
        const content = titleRef.current.querySelector('.title-content')
        if (overlay && content) {
          titleContentRef.current = true
          content.style.opacity = '0'
          overlay.style.opacity = '1'
        }
        // Swap to playful mark via DOM
        if (markRef.current) {
          const s = markRef.current.querySelector('.mark-static')
          const p = markRef.current.querySelector('.mark-playful')
          if (s) s.style.display = 'none'
          if (p) p.style.display = ''
        }
      }
    }, 2000)
    // Restore on new keystroke with fade
    if (titleContentRef.current && titleRef.current) {
      const overlay = titleRef.current.querySelector('.title-overlay')
      const content = titleRef.current.querySelector('.title-content')
      if (overlay && content) {
        overlay.style.opacity = '0'
        content.style.opacity = '1'
      }
      titleContentRef.current = null
    }
    return () => clearTimeout(idleTimerRef.current)
  }, [inputValue, thinkingPhase, isProcessing, resetIdleState])

  // Auto-resize textarea
  const resizeTextarea = useCallback((el) => {
    if (!el) return
    el.style.overflowY = 'hidden'
    el.style.height = 'auto'
    const lineHeight = parseInt(getComputedStyle(el).lineHeight) || 20
    const maxH = lineHeight * 3
    el.style.height = Math.min(el.scrollHeight, maxH) + 'px'
    if (el.scrollHeight > maxH) el.style.overflowY = 'auto'
  }, [])

  useEffect(() => {
    resizeTextarea(inputRef.current)
  }, [inputValue, resizeTextarea])

  // Scroll to bottom on new messages
  useEffect(() => {
    if (chatEndRef.current) chatEndRef.current.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  // Auto-focus input after processing completes (e.g. after AI clarification response)
  const prevProcessingRef = useRef(false)
  useEffect(() => {
    if (prevProcessingRef.current && !isProcessing && inputRef.current) {
      // Small delay to let animations settle
      setTimeout(() => inputRef.current?.focus(), 50)
    }
    prevProcessingRef.current = isProcessing
  }, [isProcessing])

  const handleSubmit = (e) => {
    e?.preventDefault()
    if (inputValue.trim() && !isProcessing) {
      onSubmit()
    }
  }

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSubmit(e)
    } else if (onKeyDown) {
      onKeyDown(e)
    }
  }

  const showHeader = title || collapsible || onDismiss
  const cardRef = useRef(null)
  const [contentOverflows, setContentOverflows] = useState(false)
  const userMessageCount = messages.filter(m => m.role === 'user').length
  const shouldActivate = userMessageCount > 0 || messages.length > 0 || isProcessing || thinkingPhase
  const [isActive, setIsActive] = useState(false)
  useEffect(() => {
    if (shouldActivate) setIsActive(true)
  }, [shouldActivate])

  const scrollAreaRef = useRef(null)

  // Check if content overflows the scroll area at 50vh
  useEffect(() => {
    const scrollArea = scrollAreaRef.current
    if (!scrollArea || !isActive) { setContentOverflows(false); return }
    const check = () => setContentOverflows(scrollArea.scrollHeight > scrollArea.clientHeight + 1)
    check()
    // Watch for child additions/size changes inside the scroll area
    const resizeObs = new ResizeObserver(check)
    const mutationObs = new MutationObserver(check)
    mutationObs.observe(scrollArea, { childList: true, subtree: true })
    // Observe all direct children for size changes
    for (const child of scrollArea.children) resizeObs.observe(child)
    return () => { resizeObs.disconnect(); mutationObs.disconnect() }
  }, [isActive, messages.length, expanded, isProcessing])

  return (
    <div
      ref={cardRef}
      className={`flex flex-col ${bare ? '' : `border ${animatedBorder ? 'chat-card-animated-border' : 'border-border'}`}`}
      data-component="ChatCard"
      style={{
        background: bare ? 'transparent' : 'white',
        borderRadius: bare ? 0 : '16px',
        boxShadow: bare ? 'none' : '0 4px 24px rgba(0,0,0,0.08), 0 1px 4px rgba(0,0,0,0.04)',
        overflow: 'hidden',
        height: !isActive || !expanded ? undefined : fillHeight ? '100%' : contentOverflows ? 'calc(100vh - 104px)' : '50vh',
        maxHeight: fillHeight ? '100%' : 'calc(100vh - 104px)',
        transition: 'height 0.4s cubic-bezier(0.34, 1.56, 0.64, 1)',
        display: 'flex',
        flexDirection: 'column',
      }}
    >
      {/* Header - sticky when card scrolls */}
      {showHeader && (
        <div
          className={`px-4 flex items-center justify-between select-none ${collapsible ? 'cursor-pointer' : ''}`}
          onClick={collapsible ? () => { const next = !expanded; setExpanded(next); onExpandedChange?.(next) } : undefined}
          style={{ flexShrink: 0, paddingTop: 16, paddingBottom: expanded ? 4 : 16, transition: 'padding-bottom 0.35s cubic-bezier(0.22, 1, 0.36, 1)', position: 'sticky', top: 0, background: bare ? 'var(--page-bg, #fafafa)' : 'white', zIndex: 2, borderRadius: bare ? 0 : '16px 16px 0 0' }}
        >
          <div className="flex items-start gap-3">
            <span ref={markRef} data-idle="false" style={{ display: 'contents' }}>
              {(thinkingPhase || isProcessing) ? (
                <TemplafyMark animation="loader" size={20} />
              ) : (showTypeahead && !suppressMarkRef.current) ? (
                <TemplafyMark animation="understanding" size={20} />
              ) : (
                <>
                  <span className="mark-static"><TemplafyMark size={20} /></span>
                  <span className="mark-playful" style={{ display: 'none' }}><TemplafyMark animation="playful" size={20} /></span>
                </>
              )}
            </span>
            <div className="flex flex-col">
              {title && (
                <span
                  ref={titleRef}
                  className="font-heading font-semibold text-text-high"
                  style={{ fontSize: '18px', position: 'relative', fontFamily: "'Garant', serif" }}
                >
                  <span className="title-content" style={{ transition: 'opacity 0.2s ease' }}>
                    {isProcessing
                      ? (processingStatus || 'Processing...')
                      : (!expanded && collapsedTitle) ? collapsedTitle : title}
                  </span>
                  <span className="title-overlay" style={{ position: 'absolute', left: 0, top: 0, opacity: 0, transition: 'opacity 0.2s ease', whiteSpace: 'nowrap' }}>
                    Keep going...
                  </span>
                </span>
              )}
              {headerDetail && (thinkingPhase || isProcessing) && (
                <span className="text-xs text-text-medium" style={{ marginTop: 2 }}>
                  {headerDetail}
                </span>
              )}
            </div>
            {messageBadge && !expanded && messages.length > 0 && (
              <span className="text-xs text-text-medium bg-black/5 px-1.5 py-0.5 rounded-full">
                {messages.length}
              </span>
            )}
          </div>
          <div className="flex items-center gap-2">
            {onClear && expanded && (
              <button
                type="button"
                onClick={(e) => { e.stopPropagation(); onClear() }}
                className="flex items-center gap-1 text-text-light hover:text-text-high transition-colors"
                style={{ fontSize: 12, fontWeight: 500 }}
              >
                <X className="w-3 h-3" />
                <span>Clear</span>
              </button>
            )}
            {collapsible && (
              expanded
                ? <Minimize2 className="w-4 h-4 text-text-medium" />
                : <Maximize2 className="w-4 h-4 text-text-medium" />
            )}
          </div>
        </div>
      )}

      {/* Body - smooth collapse via grid-template-rows */}
      <div
        style={{
          display: 'grid',
          gridTemplateRows: expanded ? '1fr' : '0fr',
          transition: 'grid-template-rows 0.4s cubic-bezier(0.22, 1, 0.36, 1)',
          minHeight: 0,
          flex: expanded ? 1 : 0,
        }}
      >
        <div style={{
          overflow: 'hidden',
          display: 'flex',
          flexDirection: 'column',
          minHeight: 0,
          opacity: expanded ? 1 : 0,
          transition: 'opacity 0.25s ease',
        }}>
            {/* Scrollable content area */}
            <div ref={scrollAreaRef} className="hide-scrollbar" style={{ overflowY: 'auto', flex: 1, minHeight: 0 }}>
            {/* Chat messages - split around children if insertChildrenAfterIndex is set */}
            {(() => {
              const splitIndex = typeof insertChildrenAfterIndex === 'number' ? insertChildrenAfterIndex : null
              const beforeMessages = splitIndex !== null ? messages.slice(0, splitIndex + 1) : messages
              const afterMessages = splitIndex !== null ? messages.slice(splitIndex + 1) : []

              return (
                <>
                  {/* Messages before children (or all messages if no split) */}
                  {beforeMessages.length > 0 && (
                    <div className="px-4 py-2 space-y-3">
                      {beforeMessages.map((message) => (
                        <ChatBubble key={message.id} message={message} />
                      ))}
                      {splitIndex === null && (isProcessing || thinkingPhase) && (
                        <div className="flex items-center gap-2 text-text-medium">
                          <Loader2 className="w-4 h-4 animate-spin" />
                          <span className="text-sm">Thinking...</span>
                        </div>
                      )}
                      {splitIndex === null && <div ref={chatEndRef} />}
                    </div>
                  )}

                  {/* Processing steps outline */}
                  {isProcessing && processingSteps.length > 0 && (
                    <div className="px-4 py-2">
                      <motion.div
                        className="rounded-xl border border-border overflow-hidden"
                        style={{ background: '#FAFAFA' }}
                        initial={{ opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.2 }}
                      >
                        <div className="px-4 py-3 flex flex-col gap-2.5">
                          {processingSteps.map((step) => (
                            <motion.div
                              key={step.label}
                              className="flex items-center gap-3"
                              initial={{ opacity: 0, x: -8 }}
                              animate={{ opacity: 1, x: 0 }}
                              transition={{ duration: 0.2, delay: 0.05 }}
                            >
                              {step.status === 'done' ? (
                                <div className="w-5 h-5 rounded-full flex items-center justify-center flex-shrink-0" style={{ background: '#E8F5E9' }}>
                                  <CheckIcon className="w-3 h-3" style={{ color: '#2D7A4A' }} />
                                </div>
                              ) : (
                                <Loader2 className="w-5 h-5 animate-spin flex-shrink-0" style={{ color: '#3355F5' }} />
                              )}
                              <span className="text-sm" style={{ color: step.status === 'done' ? '#999' : '#323232' }}>
                                {step.label}
                              </span>
                            </motion.div>
                          ))}
                        </div>
                      </motion.div>
                    </div>
                  )}

                  {/* Slot for extra content (e.g. template suggestions, inline questions) */}
                  {children}

                  {/* Messages after children (when split) */}
                  {afterMessages.length > 0 && (
                    <div className="px-4 py-2 space-y-3">
                      {afterMessages.map((message) => (
                        <ChatBubble key={message.id} message={message} />
                      ))}
                      {(isProcessing || thinkingPhase) && (
                        <div className="flex items-center gap-2 text-text-medium">
                          <Loader2 className="w-4 h-4 animate-spin" />
                          <span className="text-sm">Thinking...</span>
                        </div>
                      )}
                      <div ref={chatEndRef} />
                    </div>
                  )}
                </>
              )
            })()}
            </div>
            {/* End scrollable content area */}

            {/* Input Row - inside collapsible (default) */}
            {!keepInputOnCollapse && (
              <div className="px-4 pb-4" style={{ position: 'relative', zIndex: 11, flexShrink: 0, marginTop: 'auto', paddingTop: '8px' }}>
                <form onSubmit={handleSubmit}>
                  <div className="rounded-xl p-3 flex flex-col gap-2" style={{
                    background: isProcessing ? '#F8F8F8' : 'white',
                    border: inputActive && !isProcessing ? '1px solid #3355F5' : '1px solid #D1D5DB',
                    transition: 'border-color 0.2s ease, background 0.2s ease',
                    position: 'relative',
                    opacity: isProcessing ? 0.6 : 1,
                  }}>
                    {inputValue.trim() && !isProcessing && (
                      <button
                        type="button"
                        onClick={(e) => { e.stopPropagation(); suppressMarkRef.current = true; forceUpdate(n => n + 1); onInputChange(''); onDismiss?.(); setTimeout(() => { suppressMarkRef.current = false; }, 100); }}
                        className="text-text-light hover:text-text-high rounded-md transition-colors"
                        style={{ position: 'absolute', top: 8, right: 8, padding: 2, zIndex: 1 }}
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    )}
                    <textarea
                      ref={inputRef}
                      value={inputValue}
                      onChange={(e) => onInputChange(e.target.value)}
                      onKeyDown={handleKeyDown}
                      onFocus={onInputFocus}
                      onBlur={(e) => { resetIdleState(); onInputBlur?.(e); }}
                      placeholder={placeholder}
                      disabled={isProcessing}
                      rows={1}
                      className="text-text-high placeholder:text-text-light bg-transparent outline-none text-sm resize-none"
                      style={{ cursor: isProcessing ? 'not-allowed' : undefined }}
                    />
                    <div className="flex items-center justify-between">
                      <button type="button" disabled={isProcessing} className="p-1.5 text-text-medium hover:text-text-high bg-black/5 hover:bg-black/10 rounded-md transition-colors disabled:opacity-50 disabled:cursor-not-allowed">
                        <Plus className="w-4 h-4" />
                      </button>
                      <button
                        type="submit"
                        disabled={!inputValue.trim() || isProcessing}
                        className="rounded-md bg-action-blue text-white hover:bg-action-blue-hover disabled:opacity-50 flex items-center justify-center gap-1.5 overflow-hidden"
                        style={{
                          width: submitExpanded ? 64 : 28,
                          paddingLeft: submitExpanded ? 10 : 6,
                          paddingRight: submitExpanded ? 10 : 6,
                          paddingTop: 6,
                          paddingBottom: 6,
                          transition: 'width 0.3s cubic-bezier(0.4, 0, 0.2, 1), padding 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                        }}
                      >
                        <span style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                          {submitExpanded ? (
                            <span className="text-xs font-semibold whitespace-nowrap">Start</span>
                          ) : (
                            <ArrowUpIcon className="w-4 h-4" />
                          )}
                        </span>
                      </button>
                    </div>
                  </div>
                </form>
              </div>
            )}
        </div>
      </div>

      {/* Input Row - always visible when keepInputOnCollapse */}
      {keepInputOnCollapse && (
        <div className="px-4 pb-4" style={{ position: 'relative', zIndex: 11, flexShrink: 0, paddingTop: '8px' }}>
          <form onSubmit={handleSubmit}>
            <div className="rounded-xl p-3 flex flex-col gap-2" style={{
              background: isProcessing ? '#F8F8F8' : 'white',
              border: inputActive && !isProcessing ? '1px solid #3355F5' : '1px solid #D1D5DB',
              transition: 'border-color 0.2s ease, background 0.2s ease',
              position: 'relative',
              opacity: isProcessing ? 0.6 : 1,
            }}>
              {inputValue.trim() && !isProcessing && (
                <button
                  type="button"
                  onClick={(e) => { e.stopPropagation(); suppressMarkRef.current = true; forceUpdate(n => n + 1); onInputChange(''); setTimeout(() => { suppressMarkRef.current = false; }, 100); }}
                  className="text-text-light hover:text-text-high rounded-md transition-colors"
                  style={{ position: 'absolute', top: 8, right: 8, padding: 2, zIndex: 1 }}
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
              <textarea
                ref={inputRef}
                value={inputValue}
                onChange={(e) => onInputChange(e.target.value)}
                onKeyDown={handleKeyDown}
                onFocus={onInputFocus}
                onBlur={(e) => { resetIdleState(); onInputBlur?.(e); }}
                placeholder={placeholder}
                disabled={isProcessing}
                rows={1}
                className="text-text-high placeholder:text-text-light bg-transparent outline-none text-sm resize-none"
                style={{ cursor: isProcessing ? 'not-allowed' : undefined }}
              />
              <div className="flex items-center justify-between">
                <button type="button" disabled={isProcessing} className="p-1.5 text-text-medium hover:text-text-high bg-black/5 hover:bg-black/10 rounded-md transition-colors disabled:opacity-50 disabled:cursor-not-allowed">
                  <Plus className="w-4 h-4" />
                </button>
                <button
                  type="submit"
                  disabled={!inputValue.trim() || isProcessing}
                  className="rounded-md bg-action-blue text-white hover:bg-action-blue-hover disabled:opacity-50 flex items-center justify-center gap-1.5 overflow-hidden"
                  style={{
                    width: submitExpanded ? 64 : 28,
                    paddingLeft: submitExpanded ? 10 : 6,
                    paddingRight: submitExpanded ? 10 : 6,
                    paddingTop: 6,
                    paddingBottom: 6,
                    transition: 'width 0.3s cubic-bezier(0.4, 0, 0.2, 1), padding 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                  }}
                >
                  <span style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    {submitExpanded ? (
                      <span className="text-xs font-semibold whitespace-nowrap">Start</span>
                    ) : (
                      <ArrowUpIcon className="w-4 h-4" />
                    )}
                  </span>
                </button>
              </div>
            </div>
          </form>
        </div>
      )}
    </div>
  )
}

export default ChatCard
