import { useState, useRef, useCallback } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { PresentationsIcon, AssetsIcon, ProfileIcon } from '../icons/SidebarIcons'
import { PrototypeInspector } from '../../prototype/PrototypeInspector'
import { QuickNavMenu } from './QuickNavMenu'
import { useDocument, STAGES } from '../../contexts/DocumentContext'

const isPrototypeMode = import.meta.env.VITE_PROTOTYPE_MODE === 'true'

const sidebarItems = [
  { id: 'create', label: 'Create', icon: PresentationsIcon },
  { id: 'browse', label: 'Browse assets', icon: AssetsIcon },
]

export function AppSidebar({ collapsed, onToggleCollapse, activeSection, onSectionChange }) {
  const { setStage } = useDocument()
  const sidebarWidth = collapsed ? 80 : 256
  const [inspectorOpen, setInspectorOpen] = useState(false)
  const [navMenuOpen, setNavMenuOpen] = useState(false)

  const hoverTimer = useRef(null)

  const handleMouseEnter = useCallback(() => {
    clearTimeout(hoverTimer.current)
    hoverTimer.current = setTimeout(() => {
      if (collapsed) onToggleCollapse()
    }, 150)
  }, [collapsed, onToggleCollapse])

  const handleMouseLeave = useCallback(() => {
    clearTimeout(hoverTimer.current)
    if (!collapsed) onToggleCollapse()
  }, [collapsed, onToggleCollapse])

  const handleNavClick = (callback) => () => {
    callback()
    if (!collapsed) onToggleCollapse()
  }

  return (
    <motion.aside
      className="bg-sidebar-dark flex flex-col fixed top-2 left-2 bottom-2 z-50"
      data-component="AppSidebar"
      style={{
        width: sidebarWidth,
        borderRadius: '12px',
        padding: '16px',
        transition: 'width 0.25s cubic-bezier(0.4, 0, 0.2, 1)',
        overflow: 'hidden',
      }}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.4 }}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
    >
      {/* Logo */}
      <div
        className="flex items-end"
        style={{
          height: '32px',
          marginBottom: '40px',
          flexShrink: 0,
          paddingLeft: 9,
          paddingRight: 14,
          cursor: 'pointer',
        }}
        onClick={() => setNavMenuOpen(o => !o)}
      >
        <svg width="120" height="27" viewBox="0 0 360 80" xmlns="http://www.w3.org/2000/svg" style={{ flexShrink: 0 }}>
          <g transform="translate(30, 21)">
            <rect x="0" y="0" width="5.5" height="35" fill="white" transform="skewX(-15)" />
            <rect x="12" y="0" width="5.5" height="35" fill="white" transform="skewX(-15)" />
            <rect x="24" y="0" width="5.5" height="35" fill="white" transform="skewX(-15)" />
            <rect x="36" y="0" width="5.5" height="35" fill="white" transform="skewX(-15)" />
          </g>
          <text x="100" y="56" fontFamily="Outfit, sans-serif" fontWeight="600" fontSize="48" letterSpacing="0.02em" fill="white" style={{ opacity: collapsed ? 0 : 1, transition: 'opacity 0.1s ease' }}>Docflow</text>
        </svg>
      </div>

      {/* Navigation */}
      <nav className="flex-1" style={{ display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
        <div style={{ flexShrink: 0 }}>
          {sidebarItems.map((item) => {
            const Icon = item.icon
            const isActive = activeSection === item.id

            return (
              <button
                key={item.id}
                onClick={handleNavClick(() => onSectionChange(item.id))}
                className={`
                  w-full flex items-center py-3 rounded-lg text-left mb-1
                  ${isActive
                    ? 'bg-white/10 text-white'
                    : 'text-white/70 hover:text-white hover:bg-white/5'
                  }
                `}
                style={{
                  justifyContent: 'flex-start',
                  gap: collapsed ? 0 : 12,
                  paddingLeft: 14,
                  paddingRight: 14,
                  transition: 'gap 0.25s cubic-bezier(0.4, 0, 0.2, 1)',
                }}
              >
                <Icon className="w-5 h-5" style={{ flexShrink: 0 }} />
                <span className="font-medium text-sm whitespace-nowrap" style={{ opacity: collapsed ? 0 : 1, transition: 'opacity 0.1s ease', width: collapsed ? 0 : 'auto', overflow: 'hidden' }}>{item.label}</span>
              </button>
            )
          })}
        </div>
      </nav>

      {/* Bottom */}
      <div className="flex flex-col gap-1">

        <button
          onClick={handleNavClick(() => setStage(STAGES.PROFILE))}
          className="w-full flex items-center py-3 rounded-lg text-white/70 hover:text-white hover:bg-white/5"
          style={{
            justifyContent: 'flex-start',
            gap: collapsed ? 0 : 12,
            paddingLeft: 14,
            paddingRight: 14,
            transition: 'gap 0.25s cubic-bezier(0.4, 0, 0.2, 1)',
          }}
        >
          <ProfileIcon className="w-5 h-5" style={{ flexShrink: 0 }} />
          <span className="font-medium text-sm whitespace-nowrap" style={{ opacity: collapsed ? 0 : 1, transition: 'opacity 0.1s ease', width: collapsed ? 0 : 'auto', overflow: 'hidden' }}>Home</span>
        </button>
      </div>

      {/* Quick Navigation Menu */}
      <QuickNavMenu
        isOpen={navMenuOpen}
        onClose={() => setNavMenuOpen(false)}
      />

      {/* Prototype Inspector - rendered from sidebar, positioned outside it via fixed */}
      {isPrototypeMode && (
        <PrototypeInspector
          isOpen={inspectorOpen}
          onClose={() => setInspectorOpen(false)}
        />
      )}
    </motion.aside>
  )
}
