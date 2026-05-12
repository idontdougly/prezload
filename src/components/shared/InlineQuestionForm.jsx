import { useState, useRef, useMemo, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { X, Plus } from 'lucide-react'
import { CheckIcon } from '../icons/CheckIcon'
import { ChevronRightIcon, ChevronLeftIcon } from '../icons/ChevronIcons'

import { useDocument, STAGES } from '../../contexts/DocumentContext'

// questions.length > this → multi-input form; ≤ → one at a time
const FORM_THRESHOLD = 5

// ── QuestionCard ─────────────────────────────────────────────────────────────
function QuestionCard({ question, questionIndex, totalQuestions, onSelect, onSkip, onBack, initialValue }) {
  const isMultiselect = question.type === 'multiselect'
  const options = question.options || []
  const [hoveredIdx, setHoveredIdx] = useState(null)
  const [pendingOption, setPendingOption] = useState(null)
  const [selectedOptions, setSelectedOptions] = useState(() => {
    if (!initialValue) return new Set()
    const vals = isMultiselect
      ? initialValue.split(', ').map(v => v.trim()).filter(Boolean)
      : [initialValue]
    return new Set(vals.filter(v => options.includes(v)))
  })
  const [customTags, setCustomTags] = useState(() => {
    if (!initialValue || !isMultiselect) return []
    return initialValue.split(', ').map(v => v.trim()).filter(v => v && !options.includes(v))
  })
  const [customText, setCustomText] = useState(() => {
    if (!initialValue || isMultiselect) return ''
    return options.includes(initialValue) ? '' : initialValue
  })
  const [inputFocused, setInputFocused] = useState(false)
  const customInputRef = useRef(null)
  const somethingElseIdx = options.length

  const toggleOption = (opt) => {
    setSelectedOptions(prev => {
      const next = new Set(prev)
      next.has(opt) ? next.delete(opt) : next.add(opt)
      return next
    })
  }

  const commitMultiselect = () => {
    const all = [...selectedOptions, ...customTags]
    if (all.length > 0) onSelect(all.join(', '))
    else onSkip()
  }

  const commitCustom = () => {
    if (customText.trim()) {
      if (isMultiselect) {
        setCustomTags(prev => [...prev, customText.trim()])
        setCustomText('')
      } else {
        onSelect(customText.trim())
        setCustomText('')
      }
    }
  }

  const removeCustomTag = (idx) => {
    setCustomTags(prev => prev.filter((_, i) => i !== idx))
  }

  const somethingElseActive = isMultiselect && (customTags.length > 0 || inputFocused)

  const isLastQuestion = questionIndex === totalQuestions - 1

  // Stable ref so the keydown handler always reads the latest hoveredIdx
  const hoveredIdxRef = useRef(hoveredIdx)
  useEffect(() => { hoveredIdxRef.current = hoveredIdx }, [hoveredIdx])

  // Auto-focus the text input when it's a text-only question
  useEffect(() => {
    if (options.length === 0) {
      const t = setTimeout(() => customInputRef.current?.focus(), 180)
      return () => clearTimeout(t)
    }
  }, [options.length])

  useEffect(() => {
    const handleKeyDown = (e) => {
      // Let the text input handle its own keys
      if (document.activeElement === customInputRef.current) return

      const totalRows = options.length + (options.length > 0 ? 1 : 0) // options + "Something else" row

      if (e.key === 'ArrowUp') {
        e.preventDefault()
        setHoveredIdx(i => Math.max(0, i == null ? 0 : i - 1))
      } else if (e.key === 'ArrowDown') {
        e.preventDefault()
        setHoveredIdx(i => Math.min(totalRows - 1, i == null ? 0 : i + 1))
      } else if (e.key === 'Enter') {
        e.preventDefault()
        const idx = hoveredIdxRef.current
        if (idx != null && idx < options.length) {
          onSelect(options[idx])
        } else if (idx != null && options.length > 0) {
          customInputRef.current?.focus()
        }
      } else if (e.key === 'Escape') {
        onSkip()
      } else {
        const num = parseInt(e.key, 10)
        if (!isNaN(num) && num >= 1 && num <= options.length) {
          const opt = options[num - 1]
          if (isMultiselect) {
            toggleOption(opt)
          } else {
            setPendingOption(opt)
            setTimeout(() => onSelect(opt), 240)
          }
        } else if (!isNaN(num) && num === options.length + 1 && options.length > 0) {
          setHoveredIdx(somethingElseIdx)
          customInputRef.current?.focus()
        }
      }
    }

    document.addEventListener('keydown', handleKeyDown)
    return () => document.removeEventListener('keydown', handleKeyDown)
  }, [options, onSelect, onSkip, isMultiselect, toggleOption]) // hoveredIdx read via ref - no re-register on hover change

  return (
    <div>
      <div style={{
        background: 'white',
        borderRadius: 12,
        border: '1px solid rgba(0,0,0,0.08)',
        overflow: 'hidden',
        boxShadow: '0 2px 12px rgba(0,0,0,0.07)',
      }}>
        {/* Header */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '14px 16px', borderBottom: '1px solid #f0f0f0' }}>
          <span style={{ fontSize: 16, fontWeight: 400, color: '#323232', lineHeight: '22px' }}>
            {question.text}
          </span>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexShrink: 0, marginLeft: 12 }}>
            <button
              onClick={onBack}
              disabled={questionIndex === 0}
              style={{
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                height: 24, padding: '0px 6px', border: 'none', background: 'none',
                cursor: questionIndex > 0 ? 'pointer' : 'default',
                color: questionIndex > 0 ? '#464646' : '#ccc', borderRadius: 6,
              }}
              onMouseEnter={(e) => questionIndex > 0 && (e.currentTarget.style.background = 'rgba(27, 27, 27, 0.05)')}
              onMouseLeave={(e) => (e.currentTarget.style.background = 'none')}
              onMouseDown={(e) => questionIndex > 0 && (e.currentTarget.style.background = 'rgba(27, 27, 27, 0.1)')}
              onMouseUp={(e) => questionIndex > 0 && (e.currentTarget.style.background = 'rgba(27, 27, 27, 0.05)')}
            >
              <ChevronLeftIcon size={12} />
            </button>
            <span style={{ fontSize: 12, color: '#888' }}>
              {questionIndex + 1}/{totalQuestions}
            </span>
            <button
              onClick={() => onSkip()}
              style={{
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                height: 24, padding: '0px 6px', border: 'none', background: 'none',
                cursor: !isLastQuestion ? 'pointer' : 'default',
                color: !isLastQuestion ? '#464646' : '#ccc', borderRadius: 6,
              }}
              onMouseEnter={(e) => !isLastQuestion && (e.currentTarget.style.background = 'rgba(27, 27, 27, 0.05)')}
              onMouseLeave={(e) => (e.currentTarget.style.background = 'none')}
              onMouseDown={(e) => !isLastQuestion && (e.currentTarget.style.background = 'rgba(27, 27, 27, 0.1)')}
              onMouseUp={(e) => !isLastQuestion && (e.currentTarget.style.background = 'rgba(27, 27, 27, 0.05)')}
            >
              <ChevronRightIcon size={12} />
            </button>
            <div style={{ width: 1, height: 16, background: '#e5e7eb', margin: '0 4px' }} />
            <button
              onClick={() => onSkip(true)}
              onMouseEnter={(e) => e.currentTarget.style.background = 'rgba(27, 27, 27, 0.05)'}
              onMouseLeave={(e) => e.currentTarget.style.background = 'none'}
              onMouseDown={(e) => e.currentTarget.style.background = 'rgba(27, 27, 27, 0.1)'}
              onMouseUp={(e) => e.currentTarget.style.background = 'rgba(27, 27, 27, 0.05)'}
              style={{
                display: 'flex', flexDirection: 'row', justifyContent: 'center', alignItems: 'center',
                border: 'none', background: 'none', cursor: 'pointer',
                fontFamily: "'Open Sans', sans-serif", fontStyle: 'normal', fontWeight: 600, fontSize: 14,
                lineHeight: '20px', color: '#464646', borderRadius: '6px',
                padding: '0px 12px', height: 24, whiteSpace: 'nowrap',
              }}
            >
              Skip remaining
            </button>
          </div>
        </div>

        {/* Scrollable options area */}
        <div style={{ overflowY: 'auto', maxHeight: 'min(55vh, 420px)', padding: '8px 8px' }}>

        {/* Numbered options */}
        {options.map((opt, i) => {
          const isSelected = selectedOptions.has(opt)
          return (
            <div
              key={i}
              style={{
                display: 'flex', alignItems: 'center', gap: 12,
                padding: '13px 8px',
                background: hoveredIdx === i ? '#F1F1F1' : 'transparent',
                cursor: 'pointer',
                borderRadius: 10,
                transition: 'background 0.15s ease',
              }}
              onClick={() => {
                if (isMultiselect) { toggleOption(opt); return }
                setSelectedOptions(new Set())
                setPendingOption(opt)
                setTimeout(() => onSelect(opt), 240)
              }}
              onMouseEnter={() => setHoveredIdx(i)}
              onMouseLeave={() => setHoveredIdx(null)}
            >
              <div style={{
                width: 24, height: 24, borderRadius: isMultiselect ? 6 : 12,
                background: isSelected || pendingOption === opt ? '#3355F5' : hoveredIdx === i ? 'white' : '#F1F1F1',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontSize: 12, fontWeight: 500,
                color: isSelected || pendingOption === opt ? 'white' : '#555', flexShrink: 0,
                transition: 'background 0.35s ease',
              }}>
                {isSelected || pendingOption === opt ? <CheckIcon size={12} /> : i + 1}
              </div>
              <span style={{ flex: 1, fontSize: 14, color: '#464646', lineHeight: '20px', fontWeight: isSelected || pendingOption === opt ? 600 : 400 }}>{opt}</span>
            </div>
          )
        })}

        {/* "Something else" row + input — unified card */}
        {options.length > 0 && (
          <div
            style={{
              border: inputFocused ? '1px solid #3355F5' : '1px solid transparent',
              borderRadius: 10,
              background: somethingElseActive ? '#F1F1F1' : (hoveredIdx === somethingElseIdx || inputFocused) ? '#F1F1F1' : 'white',
              transition: 'border-color 0.15s ease, background 0.15s ease',
              overflow: 'hidden',
            }}
            onMouseEnter={() => setHoveredIdx(somethingElseIdx)}
            onMouseLeave={() => !inputFocused && setHoveredIdx(null)}
            onClick={() => {
              if (somethingElseActive) {
                setCustomTags([])
                setCustomText('')
                customInputRef.current?.blur()
              } else {
                customInputRef.current?.focus()
              }
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '13px 8px', cursor: 'pointer' }}>
              <div style={{
                width: 24, height: 24, borderRadius: isMultiselect ? 6 : 12, flexShrink: 0,
                background: somethingElseActive ? '#3355F5' : (hoveredIdx === somethingElseIdx || inputFocused) ? 'white' : '#F1F1F1',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontSize: 12, fontWeight: 500,
                color: somethingElseActive ? 'white' : '#555',
                transition: 'background 0.35s ease',
              }}>
                {somethingElseActive ? <CheckIcon size={12} /> : options.length + 1}
              </div>
              <span style={{ flex: 1, fontSize: 14, color: '#464646', lineHeight: '20px' }}>
                Something else
              </span>
            </div>

        {/* Multiselect: tags + custom input */}
        {isMultiselect && (
          <>
            <div style={{ padding: '0 8px 8px' }} onClick={e => e.stopPropagation()}>
              {customTags.length > 0 && (
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginBottom: 8 }}>
                  {customTags.map((tag, i) => (
                    <div key={i} style={{
                      display: 'flex', alignItems: 'center', gap: 4,
                      padding: '2px 8px', borderRadius: 10, height: 20,
                      background: '#D3DAF8',
                      fontSize: 12, fontWeight: 600, color: '#464646',
                    }}>
                      <span>{tag}</span>
                      <button
                        onMouseDown={e => e.preventDefault()}
                        onClick={() => removeCustomTag(i)}
                        style={{
                          display: 'flex', alignItems: 'center', justifyContent: 'center',
                          border: 'none', background: 'none', padding: 0, cursor: 'pointer',
                          color: '#464646',
                        }}
                      >
                        <X size={11} />
                      </button>
                    </div>
                  ))}
                </div>
              )}
              <div
                style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '4px 2px', cursor: 'text' }}
                onClick={() => customInputRef.current?.focus()}
              >
                <input
                  ref={customInputRef}
                  value={customText}
                  onChange={(e) => setCustomText(e.target.value)}
                  onKeyDown={(e) => {
                    e.stopPropagation()
                    if (e.key === 'Enter' && customText.trim()) commitCustom()
                    if (e.key === 'Escape') { customInputRef.current?.blur() }
                  }}
                  onFocus={() => { setInputFocused(true); setHoveredIdx(somethingElseIdx); if (!isMultiselect) setSelectedOptions(new Set()) }}
                  onBlur={() => setInputFocused(false)}
                  placeholder="Add an answer"
                  style={{
                    flex: 1, border: 'none', outline: 'none',
                    background: 'transparent', fontSize: 13,
                    color: customText ? '#323232' : '#aaa', fontFamily: 'inherit',
                  }}
                />
                <button
                  onMouseDown={e => e.preventDefault()}
                  onClick={commitCustom}
                  disabled={!customText.trim()}
                  style={{
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    width: 24, height: 24, borderRadius: 6, flexShrink: 0,
                    background: customText.trim() ? '#3355F5' : '#e8e8e8',
                    border: 'none', cursor: customText.trim() ? 'pointer' : 'default',
                    transition: 'background 0.35s ease',
                  }}
                >
                  <Plus size={13} color={customText.trim() ? 'white' : '#aaa'} />
                </button>
              </div>
            </div>
          </>
        )}

        {/* Single-select: input inside the same card */}
        {!isMultiselect && (
          <div style={{ padding: '0 8px 8px' }} onClick={e => e.stopPropagation()}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, cursor: 'text' }}
              onClick={() => customInputRef.current?.focus()}
            >
              <input
                ref={customInputRef}
                value={customText}
                onChange={(e) => setCustomText(e.target.value)}
                onKeyDown={(e) => {
                  e.stopPropagation()
                  if (e.key === 'Enter' && customText.trim()) commitCustom()
                  if (e.key === 'Escape') { customInputRef.current?.blur() }
                }}
                onFocus={() => { setInputFocused(true); setHoveredIdx(somethingElseIdx); setSelectedOptions(new Set()) }}
                onBlur={() => setInputFocused(false)}
                placeholder="Type your answer…"
                style={{
                  flex: 1, border: 'none', outline: 'none',
                  background: 'transparent', fontSize: 13, padding: '4px 2px',
                  color: customText ? '#323232' : '#aaa', fontFamily: 'inherit',
                }}
              />
              {(inputFocused || customText.trim()) && (
                <button
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={commitCustom}
                  disabled={!customText.trim()}
                  style={{
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    width: 24, height: 24, borderRadius: 6, flexShrink: 0,
                    background: customText.trim() ? '#3355F5' : '#e8e8e8',
                    border: 'none', cursor: customText.trim() ? 'pointer' : 'default',
                    transition: 'background 0.35s ease',
                  }}
                >
                  <CheckIcon size={13} color={customText.trim() ? 'white' : '#aaa'} />
                </button>
              )}
            </div>
          </div>
        )}
          </div>
        )}

        </div>{/* end scrollable options area */}

        {/* Proceed bar - single-select with a pre-existing answer */}
        {!isMultiselect && options.length > 0 && initialValue && (
          <div style={{ padding: '10px 16px', display: 'flex', justifyContent: 'flex-end', borderTop: '1px solid rgba(0,0,0,0.06)' }}>
            <button
              onClick={() => onSelect(initialValue)}
              style={{
                display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6,
                padding: isLastQuestion ? '7px 14px' : 0,
                width: isLastQuestion ? 'auto' : 32,
                height: 32,
                border: 'none', borderRadius: 8,
                background: '#3355F5', color: 'white',
                fontSize: 13, fontWeight: 600, cursor: 'pointer',
                flexShrink: 0,
              }}
            >
              {isLastQuestion ? <>Send answers <ChevronRightIcon size={13} /></> : (
                <ChevronRightIcon size={13} color="white" />
              )}
            </button>
          </div>
        )}

        {/* Confirm bar - always visible for multiselect */}
        {isMultiselect && (
          <div style={{ padding: '10px 16px', display: 'flex', justifyContent: 'flex-end', borderTop: '1px solid rgba(0,0,0,0.06)' }}>
            <button
              onClick={commitMultiselect}
              style={{
                display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6,
                padding: isLastQuestion ? '7px 14px' : 0,
                width: isLastQuestion ? 'auto' : 32,
                height: 32,
                border: 'none', borderRadius: 8,
                background: '#3355F5', color: 'white',
                fontSize: 13, fontWeight: 600, cursor: 'pointer',
                flexShrink: 0,
              }}
            >
              {isLastQuestion ? <>Send answers <ChevronRightIcon size={13} /></> : (
                <ChevronRightIcon size={13} color="white" />
              )}
            </button>
          </div>
        )}

        {/* Text-only question (no options): standalone input */}
        {!isMultiselect && options.length === 0 && (
          <div style={{ padding: '0 16px 16px' }}>
            <div
              style={{
                border: inputFocused ? '1px solid #3355F5' : '1px solid #d4d4d4',
                borderRadius: 10, padding: '8px 10px', background: 'white',
                display: 'flex', alignItems: 'flex-end', gap: 8, cursor: 'text',
                transition: 'border-color 0.15s ease',
              }}
              onClick={() => customInputRef.current?.focus()}
            >
              <textarea
                ref={customInputRef}
                value={customText}
                onChange={(e) => setCustomText(e.target.value)}
                onKeyDown={(e) => {
                  e.stopPropagation()
                  if (e.key === 'Enter' && !e.shiftKey && customText.trim()) { e.preventDefault(); commitCustom() }
                  if (e.key === 'Escape') { customInputRef.current?.blur(); onSkip() }
                }}
                onFocus={() => { setInputFocused(true); setHoveredIdx(somethingElseIdx) }}
                onBlur={() => setInputFocused(false)}
                placeholder="Type your answer…"
                style={{
                  flex: 1, border: 'none', outline: 'none', resize: 'none',
                  background: 'transparent', fontSize: 13, height: 78,
                  color: customText ? '#323232' : '#aaa', fontFamily: 'inherit', lineHeight: '19px',
                }}
              />
              <button
                onMouseDown={(e) => e.preventDefault()}
                onClick={commitCustom}
                disabled={!customText.trim()}
                style={{
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  width: 24, height: 24, borderRadius: 6, flexShrink: 0,
                  background: customText.trim() ? '#3355F5' : '#e8e8e8',
                  border: 'none', cursor: customText.trim() ? 'pointer' : 'default',
                  transition: 'background 0.35s ease',
                }}
              >
                <CheckIcon size={13} color={customText.trim() ? 'white' : '#aaa'} />
              </button>
            </div>
          </div>
        )}
      </div>

    </div>
  )
}

// ── InputRow ──────────────────────────────────────────────────────────────────
// Isolated row component so focus state changes don't re-render sibling rows.
function InputRow({ question, value, onChange, onEnter }) {
  const [focused, setFocused] = useState(false)
  const inputRef = useRef(null)

  return (
    <div style={{ padding: '12px 16px' }}>
      <div style={{ fontSize: 13, fontWeight: 500, color: '#3a3a3a', marginBottom: 8, lineHeight: '18px' }}>
        {question.text}
      </div>
      <div
        style={{
          border: focused ? '1px solid #3355F5' : '1px solid #d4d4d4',
          borderRadius: 8, padding: '7px 10px', background: 'white',
          display: 'flex', alignItems: 'center', gap: 8, cursor: 'text',
          transition: 'border-color 0.15s ease',
        }}
        onMouseDown={(e) => {
          if (e.target !== inputRef.current) {
            e.preventDefault()
            inputRef.current?.focus()
          }
        }}
      >
        <input
          ref={inputRef}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onKeyDown={(e) => {
            e.stopPropagation()
            if (e.key === 'Enter') onEnter()
            if (e.key === 'Escape') e.currentTarget.blur()
          }}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          placeholder="Type your answer…"
          style={{
            flex: 1, border: 'none', outline: 'none',
            background: 'transparent', fontSize: 13,
            color: '#323232', fontFamily: 'inherit',
          }}
        />
      </div>
    </div>
  )
}

// ── MultiInputCard ────────────────────────────────────────────────────────────
// Shows all text questions as a stacked form with a single Send button.
function MultiInputCard({ questions, onSubmit, onSkipAll, onBack, stepIndex, totalSteps }) {
  const [values, setValues] = useState(() => {
    const init = {}
    questions.forEach(q => { init[q.id] = '' })
    return init
  })

  const anyFilled = questions.some(q => String(values[q.id] || '').trim())

  const handleSubmit = () => {
    const pairs = questions
      .filter(q => String(values[q.id] || '').trim())
      .map(q => ({ id: q.id, question: q.text, answer: String(values[q.id]).trim() }))
    onSubmit(pairs)
  }

  return (
    <div style={{
      background: 'white',
      borderRadius: 12,
      border: '1px solid rgba(0,0,0,0.08)',
      overflow: 'hidden',
      boxShadow: '0 2px 12px rgba(0,0,0,0.07)',
    }}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '14px 16px', borderBottom: '1px solid #f0f0f0' }}>
        <span style={{ fontSize: 16, fontWeight: 400, color: '#323232', lineHeight: '22px' }}>
          A few quick questions
        </span>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexShrink: 0 }}>
          {totalSteps != null && (
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <button
                onClick={onBack}
                disabled={!onBack}
                style={{
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  height: 24, padding: '0px 6px', border: 'none', background: 'none',
                  cursor: onBack ? 'pointer' : 'default',
                  color: onBack ? '#464646' : '#ccc', borderRadius: 6,
                }}
                onMouseEnter={(e) => onBack && (e.currentTarget.style.background = 'rgba(27, 27, 27, 0.05)')}
                onMouseLeave={(e) => (e.currentTarget.style.background = 'none')}
                onMouseDown={(e) => onBack && (e.currentTarget.style.background = 'rgba(27, 27, 27, 0.1)')}
                onMouseUp={(e) => onBack && (e.currentTarget.style.background = 'rgba(27, 27, 27, 0.05)')}
              >
                <ChevronLeftIcon size={12} />
              </button>
              <span style={{ fontSize: 12, color: '#888' }}>{stepIndex + 1}/{totalSteps}</span>
              <button
                disabled
                style={{
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  height: 24, padding: '0px 6px', border: 'none', background: 'none',
                  cursor: 'default', color: '#ccc', borderRadius: 6,
                }}
              >
                <ChevronRightIcon size={12} />
              </button>
            </div>
          )}
          <div style={{ width: 1, height: 16, background: '#e5e7eb' }} />
          <button
            onClick={() => {
              const pairs = questions
                .filter(q => String(values[q.id] || '').trim())
                .map(q => ({ id: q.id, question: q.text, answer: String(values[q.id]).trim() }))
              onSkipAll(pairs)
            }}
            onMouseEnter={(e) => e.currentTarget.style.background = 'rgba(27, 27, 27, 0.05)'}
            onMouseLeave={(e) => e.currentTarget.style.background = 'none'}
            onMouseDown={(e) => e.currentTarget.style.background = 'rgba(27, 27, 27, 0.1)'}
            onMouseUp={(e) => e.currentTarget.style.background = 'rgba(27, 27, 27, 0.05)'}
            style={{
              display: 'flex', flexDirection: 'row', justifyContent: 'center', alignItems: 'center',
              border: 'none', background: 'none', cursor: 'pointer',
              fontFamily: "'Open Sans', sans-serif", fontStyle: 'normal', fontWeight: 600, fontSize: 14,
              lineHeight: '20px', color: '#464646', borderRadius: '6px',
              padding: '0px 12px', height: 24, whiteSpace: 'nowrap',
            }}
          >
            Skip remaining
          </button>
        </div>
      </div>

      {/* Questions - scrollable */}
      <div style={{ maxHeight: 400, overflowY: 'auto' }}>
        {questions.map((q) => (
          <InputRow
            key={q.id}
            question={q}
            value={values[q.id]}
            onChange={(val) => setValues(prev => ({ ...prev, [q.id]: val }))}
            onEnter={() => { if (anyFilled) handleSubmit() }}
          />
        ))}
      </div>

      {/* Footer */}
      <div style={{ padding: '12px 16px', display: 'flex', justifyContent: 'flex-end', borderTop: '1px solid rgba(0,0,0,0.06)' }}>
        <button
          onClick={handleSubmit}
          disabled={!anyFilled}
          style={{
            display: 'flex', alignItems: 'center', gap: 6,
            padding: '7px 14px',
            background: anyFilled ? '#3355F5' : '#e8e8e8',
            color: anyFilled ? 'white' : '#aaa',
            border: 'none', borderRadius: 8,
            cursor: anyFilled ? 'pointer' : 'default',
            fontSize: 13, fontWeight: 500,
            transition: 'background 0.15s ease, color 0.15s ease',
          }}
        >
          Send answers
          <ChevronRightIcon size={13} />
        </button>
      </div>
    </div>
  )
}

// ── InlineQuestionForm ────────────────────────────────────────────────────────
// Form mode (questions.length > FORM_THRESHOLD):
//   Phase 1 - QuestionCard for each choice question (one at a time)
//   Phase 2 - MultiInputCard with all text questions
//
// One-at-a-time mode (questions.length ≤ FORM_THRESHOLD):
//   All questions shown one at a time with navigation, choices first
export function InlineQuestionForm({ onBatch1Complete, progressRef }) {
  const { questions, answers, setAnswer, setStage } = useDocument()

  const textQuestions = useMemo(() => questions.filter(q => !q.options?.length), [questions])
  const choiceQuestions = useMemo(() => questions.filter(q => q.options?.length > 0), [questions])

  // Form mode state - choices shown first, then text form
  // Start choicesDone=true if there are no choice questions (skip straight to text form)
  const choiceQaPairsRef = useRef(progressRef?.current?.choiceQaPairs ?? [])
  const [choicesDone, setChoicesDone] = useState(() => {
    if (progressRef?.current?.choicesDone != null) return progressRef.current.choicesDone
    return choiceQuestions.length === 0
  })
  const [choiceIdx, setChoiceIdx] = useState(() => progressRef?.current?.choiceIdx ?? 0)

  // One-at-a-time mode state
  const [currentIdx, setCurrentIdx] = useState(() => progressRef?.current?.currentIdx ?? 0)

  // Sync state back to progressRef after every render so it's up-to-date on unmount
  useEffect(() => {
    if (progressRef) {
      progressRef.current = { currentIdx, choiceIdx, choicesDone, choiceQaPairs: choiceQaPairsRef.current }
    }
  })

  // Choices-first ordering for one-at-a-time mode
  const sortedQuestions = useMemo(() => [
    ...questions.filter(q => q.options?.length > 0),
    ...questions.filter(q => !q.options?.length),
  ], [questions])

  const useFormMode = true

  if (!questions.length) return null

  // ── Form mode ─────────────────────────────────────────────────────────────────
  if (useFormMode) {
    // Phase 1: choice questions one at a time
    if (!choicesDone) {
      const currentChoice = choiceQuestions[choiceIdx]
      const isLastChoice = choiceIdx === choiceQuestions.length - 1

      const handleChoiceSelect = (value) => {
        setAnswer(currentChoice.id, value)
        const updated = [...choiceQaPairsRef.current, { question: currentChoice.text, answer: value }]
        choiceQaPairsRef.current = updated
        if (isLastChoice) {
          if (textQuestions.length === 0) {
            onBatch1Complete(updated.length > 0 ? updated : null)
          } else {
            setChoicesDone(true)
          }
        } else {
          setChoiceIdx(i => i + 1)
        }
      }

      const handleChoiceSkip = (skipAll = false) => {
        if (skipAll) {
          onBatch1Complete(choiceQaPairsRef.current.length > 0 ? choiceQaPairsRef.current : null)
        } else if (isLastChoice) {
          if (textQuestions.length === 0) {
            onBatch1Complete(choiceQaPairsRef.current.length > 0 ? choiceQaPairsRef.current : null)
          } else {
            setChoicesDone(true)
          }
        } else {
          setChoiceIdx(i => i + 1)
        }
      }

      return (
        <AnimatePresence mode="wait">
          <motion.div
            key={`choice-${choiceIdx}`}
            initial={{ opacity: 0, y: 8, scale: 0.99 }}
            animate={{ opacity: 1, y: 0, scale: 1, transition: { type: 'spring', stiffness: 380, damping: 22, mass: 0.8, opacity: { duration: 0.15 } } }}
            exit={{ opacity: 0, y: -8, transition: { duration: 0.15, ease: [0.4, 0, 0.2, 1] } }}
          >
            <QuestionCard
              question={currentChoice}
              questionIndex={choiceIdx}
              totalQuestions={choiceQuestions.length + (textQuestions.length > 0 ? 1 : 0)}
              onSelect={handleChoiceSelect}
              onSkip={handleChoiceSkip}
              onBack={() => choiceIdx > 0 && setChoiceIdx(i => i - 1)}
              initialValue={answers[currentChoice.id]}
            />
          </motion.div>
        </AnimatePresence>
      )
    }

    // Phase 2: text form
    return (
      <AnimatePresence mode="wait">
        <motion.div
          key="multi-form"
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -8 }}
          transition={{ duration: 0.18, ease: [0.4, 0, 0.2, 1] }}
        >
          <MultiInputCard
            questions={textQuestions}
            stepIndex={choiceQuestions.length}
            totalSteps={choiceQuestions.length + (textQuestions.length > 0 ? 1 : 0)}
            onBack={choiceQuestions.length > 0 ? () => { setChoicesDone(false); setChoiceIdx(choiceQuestions.length - 1) } : undefined}
            onSubmit={(pairs) => {
              pairs.forEach(p => setAnswer(p.id, p.answer))
              const textQaPairs = pairs.map(({ question, answer }) => ({ question, answer }))
              const all = [...choiceQaPairsRef.current, ...textQaPairs]
              onBatch1Complete(all.length > 0 ? all : null)
            }}
            onSkipAll={(multiPairs = []) => {
              multiPairs.forEach(p => setAnswer(p.id, p.answer))
              const textQaPairs = multiPairs.map(({ question, answer }) => ({ question, answer }))
              const all = [...choiceQaPairsRef.current, ...textQaPairs]
              onBatch1Complete(all.length > 0 ? all : null)
            }}
          />
        </motion.div>
      </AnimatePresence>
    )
  }

  // ── One-at-a-time mode ────────────────────────────────────────────────────────
  const activeQuestion = sortedQuestions[currentIdx]
  const isLastQuestion = currentIdx === sortedQuestions.length - 1

  if (!activeQuestion) return null

  const advance = (currentValue = null) => {
    if (isLastQuestion) {
      const qaPairs = sortedQuestions
        .filter(q => {
          const ans = (q.id === activeQuestion.id && currentValue != null) ? currentValue : answers[q.id]
          return ans && String(ans).trim()
        })
        .map(q => {
          const ans = (q.id === activeQuestion.id && currentValue != null) ? currentValue : answers[q.id]
          return { question: q.text, answer: String(ans).trim() }
        })
      onBatch1Complete(qaPairs.length > 0 ? qaPairs : null)
    } else {
      setCurrentIdx(i => i + 1)
    }
  }

  return (
    <AnimatePresence mode="wait">
      <motion.div
        key={currentIdx}
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -8 }}
        transition={{ duration: 0.18, ease: [0.4, 0, 0.2, 1] }}
      >
        <QuestionCard
          question={activeQuestion}
          questionIndex={currentIdx}
          totalQuestions={sortedQuestions.length}
          onSelect={(value) => { setAnswer(activeQuestion.id, value); advance(value) }}
          onSkip={(skipAll = false) => {
            if (skipAll) {
              const qaPairs = sortedQuestions
                .filter(q => answers[q.id] && String(answers[q.id]).trim())
                .map(q => ({ question: q.text, answer: String(answers[q.id]).trim() }))
              onBatch1Complete(qaPairs.length > 0 ? qaPairs : null)
            } else {
              advance()
            }
          }}
          onBack={() => currentIdx > 0 && setCurrentIdx(i => i - 1)}
          initialValue={answers[activeQuestion.id]}
        />
      </motion.div>
    </AnimatePresence>
  )
}

// ── useQuestionProgress ───────────────────────────────────────────────────────
export function useQuestionProgress() {
  const { questions, answers } = useDocument()
  return useMemo(() => {
    if (questions.length === 0) return null
    const totalAnswered = questions.filter(q => answers[q.id] && (
      Array.isArray(answers[q.id]) ? answers[q.id].length > 0 : String(answers[q.id]).trim() !== ''
    )).length
    const totalRequired = questions.filter(q => q.required).length
    const answeredRequired = questions.filter(q => q.required && answers[q.id] && (
      Array.isArray(answers[q.id]) ? answers[q.id].length > 0 : String(answers[q.id]).trim() !== ''
    )).length
    if (answeredRequired >= totalRequired) return { text: 'Ready to continue', done: true }
    return { text: `${totalAnswered} of ${questions.length} answered`, done: false }
  }, [questions, answers])
}

export default InlineQuestionForm
