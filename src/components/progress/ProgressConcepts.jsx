import { useState, useEffect, useRef, useMemo } from 'react'
import { motion, AnimatePresence } from 'framer-motion'

/* ═══════════════════════════════════════════════════════════════
   Shared constants
   ═══════════════════════════════════════════════════════════════ */

const BLUE = '#4A61ED'
const GREEN = '#22C55E'
const DARK = '#ffffff'

const TAG_POOLS = {
  1: ['Parsing', 'Intent analysis', 'Clarifying', 'Context mapping'],
  2: ['Structuring', 'Optimizing', 'Section analysis', 'Cross-referencing', 'Hierarchy mapping'],
  3: ['Template scan', 'Layout matching', 'Visual fitting', 'Grid analysis', 'Style mapping'],
  4: ['Reviewing', 'Quality check', 'Consistency', 'Validation', 'Alignment check'],
  5: ['Rendering', 'Exporting', 'Slide generation', 'Asset embedding', 'Finalizing'],
}

function useAnimatedNumber(target, duration = 800) {
  const [value, setValue] = useState(0)
  const rafRef = useRef(null)
  const startRef = useRef({ value: 0, time: 0, target: 0 })

  useEffect(() => {
    const start = startRef.current
    start.value = value
    start.time = performance.now()
    start.target = target

    const animate = (now) => {
      const elapsed = now - start.time
      const t = Math.min(elapsed / duration, 1)
      const eased = 1 - Math.pow(1 - t, 3)
      setValue(start.value + (start.target - start.value) * eased)
      if (t < 1) rafRef.current = requestAnimationFrame(animate)
    }

    rafRef.current = requestAnimationFrame(animate)
    return () => rafRef.current && cancelAnimationFrame(rafRef.current)
  }, [target, duration])

  return value
}

/* ═══════════════════════════════════════════════════════════════
   Mission Control
   ═══════════════════════════════════════════════════════════════ */

export function MissionControl({ step, totalSteps, stepTitle, agentName, statusText, progress, loading, complete }) {
  const pct = Math.round(progress * 100)
  const animatedPct = useAnimatedNumber(pct)
  const tags = useMemo(() => TAG_POOLS[step] || TAG_POOLS[1], [step])
  const [visibleTags, setVisibleTags] = useState([])
  const segments = 40

  useEffect(() => {
    if (!loading) { setVisibleTags([]); return }
    const cycle = () => {
      const count = Math.floor(Math.random() * 3) + 1
      const shuffled = [...tags].sort(() => Math.random() - 0.5)
      setVisibleTags(shuffled.slice(0, count))
    }
    cycle()
    const iv = setInterval(cycle, 2000)
    return () => clearInterval(iv)
  }, [loading, tags])

  const resolvedCount = Math.min(Math.round(progress * totalSteps), totalSteps)
  const naturalStatus = statusText || `Analyzing document structure, ${resolvedCount} of ${totalSteps} sections resolved`

  return (
    <div style={{ pointerEvents: 'none' }}>
      <motion.div
        initial={{ opacity: 0, y: 10, scale: 0.97 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        style={{
          background: '#FFFFFF', borderRadius: 12, padding: '16px 20px', width: '100%',
          border: 'none',
          boxShadow: '0px 0px 0px 1px rgba(41, 48, 56, 0.06), 0px 2px 4px rgba(41, 48, 56, 0.03), 0px 6px 12px rgba(41, 48, 56, 0.03)',
        }}
      >
        {/* Header */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 4 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            {loading && (
              <motion.div
                animate={{ scale: [1, 1.3, 1], opacity: [0.6, 1, 0.6] }}
                transition={{ duration: 2, repeat: Infinity }}
                style={{ width: 8, height: 8, borderRadius: '50%', background: BLUE }}
              />
            )}
            <span style={{ fontSize: 14, fontWeight: 700, color: '#1a1a1a' }}>{agentName}</span>
          </div>
        </div>

        {/* Natural language status */}
        <div style={{ fontSize: 12, color: '#666', marginBottom: 12, lineHeight: 1.4 }}>
          {naturalStatus}
        </div>

        <div style={{ height: 1, background: '#e5e7eb', marginBottom: 12 }} />

        {/* Tags / Complete label */}
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginBottom: 12, minHeight: 24 }}>
          {complete ? (
            <motion.span
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              style={{ fontSize: 11, color: GREEN, fontWeight: 600 }}
            >
              Complete
            </motion.span>
          ) : (
            <AnimatePresence mode="popLayout">
              {visibleTags.map(tag => (
                <motion.span
                  key={tag}
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.8 }}
                  transition={{ type: 'spring', stiffness: 400, damping: 20 }}
                  style={{
                    fontSize: 10, fontWeight: 600, color: BLUE, background: `${BLUE}18`,
                    padding: '3px 8px', borderRadius: 4,
                  }}
                >
                  {tag}
                </motion.span>
              ))}
            </AnimatePresence>
          )}
        </div>

        {/* Segmented progress bar */}
        <div style={{ display: 'flex', gap: 3 }}>
          {Array.from({ length: segments }, (_, i) => {
            const segProgress = (i + 1) / segments
            const filled = progress >= segProgress
            const partial = !filled && progress >= i / segments
            return (
              <motion.div
                key={i}
                animate={{
                  background: filled || partial ? BLUE : '#e0e0e0',
                  opacity: filled ? 1 : partial ? 0.6 : 1,
                }}
                transition={{ duration: 0.3 }}
                style={{ flex: 1, height: 20, borderRadius: 3 }}
              />
            )
          })}
        </div>
      </motion.div>
    </div>
  )
}
MissionControl.displayName = 'Mission Control'
MissionControl.conceptId = 'mission-control'
