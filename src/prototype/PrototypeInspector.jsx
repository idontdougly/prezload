import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { ChevronDown, Eye } from 'lucide-react'
import { CheckIcon } from '../components/icons/CheckIcon'
import { useSlotRegistry } from './SlotRegistry'
import { views } from './views.config'

const viewNames = Object.keys(views)

function blinkSlot(slotName) {
  const wrappers = document.querySelectorAll(`[data-slot="${slotName}"]`)
  if (!wrappers.length) return
  wrappers.forEach(wrapper => {
    const el = wrapper.firstElementChild || wrapper
    const origShadow = el.style.boxShadow
    let count = 0
    const interval = setInterval(() => {
      if (count % 2 === 0) {
        el.style.boxShadow = 'inset 0 0 0 3px rgba(99,179,255,0.85)'
      } else {
        el.style.boxShadow = origShadow || 'none'
      }
      count++
      if (count >= 4) {
        clearInterval(interval)
        el.style.boxShadow = origShadow
      }
    }, 180)
  })
}

function buildTree(slots) {
  const roots = []
  const childrenMap = {}

  for (const [name, slot] of Object.entries(slots)) {
    const parent = slot.parent
    if (parent) {
      if (!childrenMap[parent]) childrenMap[parent] = []
      childrenMap[parent].push(name)
    } else {
      roots.push(name)
    }
  }

  return { roots, childrenMap }
}

function SlotRow({ name, slot, depth, expandedSlot, toggleExpand, swapSlot, children: childSlots }) {
  const isExpanded = expandedSlot === name
  const variantNames = slot.variantNames || []
  const canExpand = variantNames.length > 1

  return (
    <div style={{ borderBottom: depth === 0 ? '1px solid rgba(255,255,255,0.05)' : 'none' }}>
      {/* Slot header row */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          padding: depth === 0 ? '8px 0' : '5px 0',
          paddingLeft: depth * 20,
          gap: 8,
        }}
      >
        {/* Eye icon - blink */}
        <button
          onClick={(e) => { e.stopPropagation(); blinkSlot(name) }}
          style={{
            flexShrink: 0,
            width: 24,
            height: 24,
            borderRadius: 6,
            background: 'transparent',
            border: 'none',
            color: 'rgba(255,255,255,0.35)',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            transition: 'color 0.15s ease',
          }}
          onMouseEnter={(e) => e.currentTarget.style.color = 'rgba(99,179,255,0.9)'}
          onMouseLeave={(e) => e.currentTarget.style.color = 'rgba(255,255,255,0.35)'}
          title="Highlight slot"
        >
          <Eye style={{ width: 14, height: 14 }} />
        </button>

        {/* Slot name - click to expand (only if multiple variants) */}
        <div
          onClick={() => canExpand && toggleExpand(name)}
          style={{
            flex: 1,
            minWidth: 0,
            cursor: canExpand ? 'pointer' : 'default',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          <div>
            <div style={{
              fontSize: depth === 0 ? 13 : 12,
              fontWeight: 500,
              color: depth === 0 ? 'rgba(255,255,255,0.8)' : 'rgba(255,255,255,0.6)',
              fontFamily: 'ui-monospace, monospace',
              whiteSpace: 'nowrap',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
            }}>
              {name}
            </div>
            {canExpand && (
              <div style={{ fontSize: 11, color: 'rgba(255,255,255,0.4)', marginTop: 1 }}>
                {variantNames[slot.activeIndex] || `Variant ${slot.activeIndex}`}
              </div>
            )}
          </div>
          {canExpand && (
            <motion.div
              animate={{ rotate: isExpanded ? 180 : 0 }}
              transition={{ duration: 0.15 }}
              style={{ flexShrink: 0, color: 'rgba(255,255,255,0.3)', marginLeft: 6 }}
            >
              <ChevronDown style={{ width: 14, height: 14 }} />
            </motion.div>
          )}
        </div>
      </div>

      {/* Expanded variant list */}
      <AnimatePresence>
        {isExpanded && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.15 }}
            style={{ overflow: 'hidden' }}
          >
            <div style={{ paddingBottom: 6, paddingLeft: 32 + depth * 20 }}>
              {variantNames.map((vName, idx) => {
                const isActive = slot.activeIndex === idx
                return (
                  <button
                    key={idx}
                    onClick={() => swapSlot(name, idx)}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 8,
                      width: '100%',
                      padding: '5px 8px',
                      borderRadius: 6,
                      border: 'none',
                      background: isActive ? 'rgba(99,179,255,0.1)' : 'transparent',
                      borderLeft: isActive ? '2px solid rgba(99,179,255,0.8)' : '2px solid transparent',
                      cursor: 'pointer',
                      transition: 'background 0.12s ease',
                      textAlign: 'left',
                    }}
                    onMouseEnter={(e) => { if (!isActive) e.currentTarget.style.background = 'rgba(255,255,255,0.04)' }}
                    onMouseLeave={(e) => { if (!isActive) e.currentTarget.style.background = 'transparent' }}
                  >
                    <span style={{
                      fontSize: 12,
                      fontFamily: 'ui-monospace, monospace',
                      fontWeight: isActive ? 500 : 400,
                      color: isActive ? 'rgba(99,179,255,0.95)' : 'rgba(255,255,255,0.55)',
                      flex: 1,
                    }}>
                      {vName}
                    </span>
                    {isActive && (
                      <CheckIcon size={12} color="rgba(99,179,255,0.8)" style={{ flexShrink: 0 }} />
                    )}
                  </button>
                )
              })}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Child slots */}
      {childSlots}
    </div>
  )
}

export function PrototypeInspector({ isOpen, onClose }) {
  const registry = useSlotRegistry()
  const [expandedSlot, setExpandedSlot] = useState(null)

  if (!registry) return null

  const { currentView, slots, swapSlot, swapView } = registry
  const { roots, childrenMap } = buildTree(slots)

  const toggleExpand = (name) => {
    setExpandedSlot(prev => prev === name ? null : name)
  }

  const renderSlot = (name, depth) => {
    const slot = slots[name]
    if (!slot) return null
    const children = childrenMap[name] || []

    return (
      <SlotRow
        key={name}
        name={name}
        slot={slot}
        depth={depth}
        expandedSlot={expandedSlot}
        toggleExpand={toggleExpand}
        swapSlot={swapSlot}
      >
        {children.length > 0 && (
          <div style={{ paddingLeft: 0 }}>
            {children.map(childName => renderSlot(childName, depth + 1))}
          </div>
        )}
      </SlotRow>
    )
  }

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <div
            style={{ position: 'fixed', inset: 0, zIndex: 9998 }}
            onClick={onClose}
          />

          <motion.div
            initial={{ opacity: 0, x: -12, scale: 0.97 }}
            animate={{ opacity: 1, x: 0, scale: 1 }}
            exit={{ opacity: 0, x: -12, scale: 0.97 }}
            transition={{ duration: 0.15 }}
            style={{
              position: 'fixed',
              top: 100,
              left: 18,
              width: 320,
              background: 'rgba(18, 18, 22, 0.92)',
              backdropFilter: 'blur(20px)',
              borderRadius: 14,
              border: '1px solid rgba(255,255,255,0.1)',
              padding: '16px 0',
              transformOrigin: 'top left',
              boxShadow: '0 12px 40px rgba(0,0,0,0.35)',
              zIndex: 9999,
            }}
          >
            {/* View selector */}
            <div style={{ padding: '0 18px 14px', borderBottom: '1px solid rgba(255,255,255,0.07)' }}>
              <div style={{ fontSize: 11, fontWeight: 600, color: 'rgba(255,255,255,0.4)', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 8 }}>
                View
              </div>
              <select
                value={currentView || ''}
                onChange={(e) => swapView(e.target.value)}
                style={{
                  width: '100%',
                  background: 'rgba(255,255,255,0.07)',
                  border: '1px solid rgba(255,255,255,0.1)',
                  borderRadius: 8,
                  color: 'rgba(255,255,255,0.9)',
                  fontSize: 14,
                  padding: '7px 10px',
                  outline: 'none',
                  cursor: 'pointer',
                  fontFamily: 'inherit',
                }}
              >
                {viewNames.map(name => (
                  <option key={name} value={name} style={{ background: '#1a1a1e' }}>
                    {name}
                  </option>
                ))}
              </select>
            </div>

            {/* Slots tree */}
            <div style={{ padding: '14px 18px 4px' }}>
              <div style={{ fontSize: 11, fontWeight: 600, color: 'rgba(255,255,255,0.4)', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 10 }}>
                Slots
              </div>
              {roots.length === 0 && (
                <div style={{ fontSize: 13, color: 'rgba(255,255,255,0.3)', fontStyle: 'italic', paddingBottom: 10 }}>
                  No slots registered
                </div>
              )}
              {roots.map(name => renderSlot(name, 0))}
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  )
}
