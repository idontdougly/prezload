import { useState, useRef, useCallback, useEffect } from 'react'
import { motion } from 'framer-motion'
import { X } from 'lucide-react'

const DRAWER_WIDTH = 385
const easing = [0.4, 0, 0.2, 1]

const THEMES = [
  {
    id: 'minimalist',
    name: 'Minimalist',
    slideCount: 20,
    folder: 'Minimalist',
  },
  {
    id: 'colourful',
    name: 'Bold',
    slideCount: 21,
    folder: 'Colourful',
  },
  {
    id: 'professional',
    name: 'Professional',
    slideCount: 28,
    folder: 'Professional',
  },
]

function getSlides(theme) {
  return Array.from({ length: theme.slideCount }, (_, i) => `/themes/${theme.folder}/Slide${i + 1}.jpeg`)
}

function SlidePreview({ theme, isSelected, onSelect }) {
  const scrollRef = useRef(null)
  const [currentSlide, setCurrentSlide] = useState(1)
  const slides = getSlides(theme)

  const handleScroll = useCallback(() => {
    const el = scrollRef.current
    if (!el) return
    const slideHeight = el.scrollHeight / slides.length
    const index = Math.round(el.scrollTop / slideHeight)
    setCurrentSlide(Math.min(index + 1, slides.length))
  }, [slides.length])

  return (
    <div
      onClick={() => onSelect(theme.id)}
      style={{
        border: 'none',
        borderRadius: 12,
        padding: 12,
        cursor: 'pointer',
        background: isSelected ? '#E8E8E8' : 'transparent',
        transition: 'all 0.15s ease',
      }}
    >
      {/* Radio + label row */}
      <div className="flex items-center gap-3" style={{ marginBottom: 10 }}>
        <span className="custom-radio" style={{ position: 'relative', width: 16, height: 16, flexShrink: 0 }}>
          <input
            type="radio"
            name="theme"
            checked={isSelected}
            onChange={() => onSelect(theme.id)}
            style={{ position: 'absolute', opacity: 0, width: 0, height: 0 }}
          />
          <span style={{
            width: 14, height: 14, borderRadius: 11,
            border: isSelected ? '1px solid #4A61ED' : '1px solid #BABABA',
            background: isSelected ? '#4A61ED' : '#FFFFFF',
            boxSizing: 'border-box',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            transition: 'background 0.15s ease, border-color 0.15s ease',
          }}>
            <span style={{
              width: 4, height: 4, borderRadius: '50%',
              background: isSelected ? '#FFFFFF' : 'transparent',
              transition: 'background 0.15s ease',
            }} />
          </span>
        </span>
        <span style={{ fontSize: 14, fontWeight: 700, color: '#323232' }}>
          {theme.name}
        </span>
      </div>

      {/* Document preview - scrollable slide stack */}
      <div style={{ position: 'relative', borderRadius: 8, overflow: 'hidden', background: '#6B6B6B', paddingTop: 8 }}>
        <div
          ref={scrollRef}
          onScroll={handleScroll}
          className="preview-scrollbar"
          style={{
            width: '100%',
            maxHeight: 212,
            overflowY: 'auto',
            scrollSnapType: 'y mandatory',
            display: 'flex',
            flexDirection: 'column',
            gap: 8,
            padding: '0 8px 8px 8px',
          }}
        >
          {slides.map((src, i) => (
            <div key={src} style={{ scrollSnapAlign: 'start', flexShrink: 0, borderRadius: 4, overflow: 'hidden' }}>
              <img
                src={src}
                alt={`${theme.name} slide ${i + 1}`}
                draggable={false}
                style={{ display: 'block', width: '100%', height: 'auto' }}
              />
            </div>
          ))}
        </div>

        {/* Counter pill */}
        <div style={{
          position: 'absolute', bottom: 6, left: 6,
          background: 'rgba(0, 0, 0, 0.45)', backdropFilter: 'blur(4px)',
          borderRadius: 100, padding: '2px 8px',
          fontSize: 11, fontWeight: 600, color: '#FFFFFF',
          pointerEvents: 'none', lineHeight: '18px',
        }}>
          {currentSlide}/{slides.length}
        </div>

      </div>
    </div>
  )
}

export function ThemeDrawer({ selectedTheme, onSelect, onClose }) {
  return (
    <motion.div
      className="fixed top-0 bottom-0 right-0 flex flex-col"
      data-component="ThemeDrawer"
      style={{
        width: DRAWER_WIDTH,
        background: '#FDFDFD',
        borderLeft: '1px solid #DFDFDF',
        zIndex: 50,
      }}
      initial={{ x: DRAWER_WIDTH }}
      animate={{ x: 0 }}
      exit={{ x: DRAWER_WIDTH }}
      transition={{ duration: 0.3, ease: easing }}
    >
      {/* Header */}
      <div
        className="flex items-center justify-between px-4 flex-shrink-0"
        style={{
          height: 48,
          marginTop: 18,
          borderBottom: '1px solid #DFDFDF',
        }}
      >
        <span
          className="font-heading font-bold truncate"
          style={{ fontSize: 18, color: '#323232', lineHeight: '18px' }}
        >
          Choose a theme
        </span>
        <button
          onClick={onClose}
          className="flex items-center justify-center hover:bg-black/5 rounded-md transition-colors"
          style={{ width: 24, height: 24, flexShrink: 0 }}
        >
          <X size={16} color="#464646" />
        </button>
      </div>

      {/* Body - scrollable list of theme cards */}
      <div className="flex-1 overflow-y-auto" style={{ padding: '16px' }}>
        <div className="flex flex-col gap-3">
          {THEMES.map((theme) => (
            <SlidePreview
              key={theme.id}
              theme={theme}
              isSelected={selectedTheme === theme.id}
              onSelect={onSelect}
            />
          ))}
        </div>
      </div>

      {/* Footer */}
      <div
        className="flex items-center justify-end px-4 flex-shrink-0"
        style={{
          height: 64,
          background: '#FFFFFF',
          borderTop: '1px solid #DFDFDF',
        }}
      >
        <button
          onClick={onClose}
          className="flex items-center justify-center"
          style={{
            background: '#4A61ED',
            borderRadius: 6,
            padding: '8px 16px',
            fontFamily: "'Open Sans', sans-serif",
            fontSize: 14,
            fontWeight: 700,
            color: '#FFFFFF',
            border: 'none',
            cursor: 'pointer',
            transition: 'background 0.15s ease',
          }}
          onMouseEnter={(e) => (e.currentTarget.style.background = '#3B50D4')}
          onMouseLeave={(e) => (e.currentTarget.style.background = '#4A61ED')}
        >
          Use theme
        </button>
      </div>
    </motion.div>
  )
}

export { DRAWER_WIDTH as THEME_DRAWER_WIDTH, THEMES }
export default ThemeDrawer
