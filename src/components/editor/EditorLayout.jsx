import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { MessageSquare } from 'lucide-react'
import { Sidebar } from './Sidebar'
import { StructuredCanvas } from './StructuredCanvas'
import { AgentSidebar } from './AgentSidebar'
import { useDocument, STAGES } from '../../contexts/DocumentContext'

export function EditorLayout() {
  const [showAgentSidebar, setShowAgentSidebar] = useState(true)
  const { setStage } = useDocument()

  const handlePreview = () => {
    setStage(STAGES.PREVIEW)
  }

  return (
    <motion.div
      className="h-screen flex bg-canvas"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.3 }}
    >
      {/* Left sidebar */}
      <Sidebar onPreview={handlePreview} />

      {/* Main canvas */}
      <StructuredCanvas />

      {/* Right agent sidebar */}
      <AnimatePresence>
        {showAgentSidebar && (
          <motion.div
            initial={{ x: 340, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: 340, opacity: 0 }}
            transition={{ duration: 0.3 }}
          >
            <AgentSidebar onClose={() => setShowAgentSidebar(false)} />
          </motion.div>
        )}
      </AnimatePresence>

      {/* Toggle agent sidebar button (when hidden) */}
      <AnimatePresence>
        {!showAgentSidebar && (
          <motion.button
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9 }}
            onClick={() => setShowAgentSidebar(true)}
            className="fixed right-4 bottom-4 p-4 bg-action-blue text-white rounded-full shadow-300 hover:bg-action-blue-hover transition-colors z-10"
          >
            <MessageSquare className="w-6 h-6" />
          </motion.button>
        )}
      </AnimatePresence>
    </motion.div>
  )
}

export default EditorLayout
