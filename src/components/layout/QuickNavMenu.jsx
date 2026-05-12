import { motion, AnimatePresence } from 'framer-motion'
import { useDocument, STAGES } from '../../contexts/DocumentContext'

const NAV_ITEMS = [
  { id: 'create', stage: STAGES.SELECTION, label: 'Create' },
  { id: 'chat', stage: STAGES.CHAT, label: 'Chat' },
  { id: 'outline', stage: STAGES.OUTLINE, label: 'Plan loader: Sections' },
  { id: 'outline-layouts', stage: STAGES.OUTLINE, label: 'Plan loader: Layouts', skipToLayouts: true },
  { id: 'outline-complete', stage: STAGES.OUTLINE, label: 'Plan overview', skipToComplete: true },
  { id: 'finalizing', stage: STAGES.OUTLINE, label: 'Finalizing slides', skipToFinalizing: true },
  { id: 'created', stage: STAGES.OUTLINE, label: 'Document created', skipToFinalizingComplete: true },
]

export function QuickNavMenu({ isOpen, onClose }) {
  const { stage: currentStage, outlineMode, setStage, setOutlineMode } = useDocument()

  const handleNavigate = (item) => {
    if (item.skipToFinalizingComplete) {
      setOutlineMode('finalizingComplete')
    } else if (item.skipToFinalizing) {
      setOutlineMode('finalizing')
    } else if (item.skipToLayouts) {
      setOutlineMode('layouts')
    } else if (item.skipToComplete) {
      setOutlineMode('complete')
    } else if (item.stage === STAGES.OUTLINE) {
      setOutlineMode('loading')
    }
    // Force remount by going to a different stage first
    if (currentStage === item.stage) {
      setStage(STAGES.SELECTION)
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          setStage(item.stage)
        })
      })
    } else {
      setStage(item.stage)
    }
    onClose()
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
            initial={{ opacity: 0, y: -8, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.97 }}
            transition={{ duration: 0.15 }}
            style={{
              position: 'fixed',
              top: 18,
              left: 100,
              width: 280,
              background: 'rgba(18, 18, 22, 0.95)',
              backdropFilter: 'blur(20px)',
              borderRadius: 14,
              border: '1px solid rgba(255,255,255,0.1)',
              padding: '8px',
              transformOrigin: 'top left',
              boxShadow: '0 12px 40px rgba(0,0,0,0.35)',
              zIndex: 9999,
            }}
          >
            <div style={{ padding: '8px 10px 10px', borderBottom: '1px solid rgba(255,255,255,0.07)', marginBottom: 4 }}>
              <span style={{ fontSize: 11, fontWeight: 600, color: 'rgba(255,255,255,0.4)', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
                Quick navigation
              </span>
            </div>

            {NAV_ITEMS.map((item) => {
              const isCurrent = currentStage === item.stage && (() => {
        if (item.stage !== STAGES.OUTLINE) return true
        if (item.skipToFinalizingComplete) return outlineMode === 'finalizingComplete'
        if (item.skipToFinalizing) return outlineMode === 'finalizing'
        if (item.skipToComplete) return outlineMode === 'complete'
        if (item.skipToLayouts) return outlineMode === 'layouts'
        return outlineMode === 'loading'
      })()

              return (
                <button
                  key={item.id}
                  onClick={() => handleNavigate(item)}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    width: '100%',
                    padding: '8px 10px',
                    borderRadius: 8,
                    border: 'none',
                    background: isCurrent ? 'rgba(255,255,255,0.08)' : 'transparent',
                    cursor: 'pointer',
                    textAlign: 'left',
                    transition: 'background 0.12s ease',
                  }}
                  onMouseEnter={(e) => { if (!isCurrent) e.currentTarget.style.background = 'rgba(255,255,255,0.05)' }}
                  onMouseLeave={(e) => { if (!isCurrent) e.currentTarget.style.background = 'transparent' }}
                >
                  <span style={{
                    fontSize: 13, fontWeight: 500,
                    color: isCurrent ? 'rgba(255,255,255,0.95)' : 'rgba(255,255,255,0.7)',
                  }}>
                    {item.label}
                  </span>
                  {isCurrent && (
                    <div style={{
                      width: 6, height: 6, borderRadius: '50%',
                      background: 'rgba(99,179,255,0.8)', flexShrink: 0,
                    }} />
                  )}
                </button>
              )
            })}
          </motion.div>
        </>
      )}
    </AnimatePresence>
  )
}
