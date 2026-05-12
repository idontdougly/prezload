import { motion } from 'framer-motion'
import {
  FileText,
  PenTool,
  RefreshCw,
  Eye,
  Settings,
  HelpCircle
} from 'lucide-react'
import { useDocument, STAGES } from '../../contexts/DocumentContext'
import { ChevronLeftIcon } from '../icons/ChevronIcons'

const modes = [
  { id: 'create', label: 'Create', icon: FileText, description: 'Start from scratch' },
  { id: 'draft', label: 'Draft', icon: PenTool, description: 'AI-assisted writing' },
  { id: 'convert', label: 'Convert', icon: RefreshCw, description: 'Transform documents' },
]

export function Sidebar({ onPreview }) {
  const { activeMode, setActiveMode, documentStructure, setStage } = useDocument()

  return (
    <aside className="w-60 bg-sidebar-dark flex flex-col h-full">
      {/* Logo */}
      <div className="p-4 border-b border-white/10">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-action-blue flex items-center justify-center">
            <FileText className="w-4 h-4 text-white" />
          </div>
          <span className="font-heading font-bold text-white">DocFlow</span>
        </div>
      </div>

      {/* Back button */}
      <button
        onClick={() => setStage(STAGES.BUILD_MODE)}
        className="mx-3 mt-3 flex items-center gap-2 px-3 py-2 text-white/60 hover:text-white hover:bg-white/5 rounded-lg transition-colors"
      >
        <ChevronLeftIcon className="w-4 h-4" />
        <span className="text-sm">Back to chat</span>
      </button>

      {/* Document name */}
      <div className="px-4 py-3 border-b border-white/10">
        <p className="text-xs text-white/40 uppercase tracking-wider mb-1">Document</p>
        <p className="text-sm text-white font-medium truncate">
          {documentStructure?.name || 'Untitled'}
        </p>
      </div>

      {/* Mode selector */}
      <div className="p-3">
        <p className="text-xs text-white/40 uppercase tracking-wider mb-2 px-2">Mode</p>
        <div className="space-y-1">
          {modes.map((mode) => {
            const Icon = mode.icon
            const isActive = activeMode === mode.id

            return (
              <button
                key={mode.id}
                onClick={() => setActiveMode(mode.id)}
                className={`
                  w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-left transition-all
                  ${isActive
                    ? 'bg-white/10 text-white'
                    : 'text-white/60 hover:text-white hover:bg-white/5'
                  }
                `}
              >
                <Icon className="w-4 h-4 flex-shrink-0" />
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium">{mode.label}</p>
                  <p className="text-xs text-white/40 truncate">{mode.description}</p>
                </div>
                {isActive && (
                  <motion.div
                    layoutId="activeMode"
                    className="w-1 h-8 bg-action-blue rounded-full"
                  />
                )}
              </button>
            )
          })}
        </div>
      </div>

      {/* Spacer */}
      <div className="flex-1" />

      {/* Bottom actions */}
      <div className="p-3 border-t border-white/10 space-y-1">
        <button
          onClick={onPreview}
          className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-white/60 hover:text-white hover:bg-white/5 transition-colors"
        >
          <Eye className="w-4 h-4" />
          <span className="text-sm">Preview</span>
        </button>

        <button className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-white/60 hover:text-white hover:bg-white/5 transition-colors">
          <Settings className="w-4 h-4" />
          <span className="text-sm">Settings</span>
        </button>

        <button className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-white/60 hover:text-white hover:bg-white/5 transition-colors">
          <HelpCircle className="w-4 h-4" />
          <span className="text-sm">Help</span>
        </button>
      </div>
    </aside>
  )
}

export default Sidebar
