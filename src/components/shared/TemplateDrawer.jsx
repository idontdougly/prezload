import { useMemo, useRef, useState, useCallback, useEffect } from 'react'
import { motion } from 'framer-motion'
import { X, Folder, Maximize2 } from 'lucide-react'

const DRAWER_WIDTH = 385

const easing = [0.4, 0, 0.2, 1]

const FRONT_SLIDES = [
  '/slides/Slide=Front1.jpg',
  '/slides/Slide=Front2.jpg',
  '/slides/Slide=Front3.jpg',
  '/slides/Slide=Front4.jpg',
  '/slides/Slide=Front5.jpg',
]

const OTHER_SLIDES = [
  '/slides/Slide=Agenda.png',
  '/slides/Slide=Slide3.png',
  '/slides/Slide=Slide4.png',
  '/slides/Slide=Slide5.png',
  '/slides/Slide=Slide6.png',
  '/slides/Slide=Slide7.png',
  '/slides/Slide=Slide8.png',
  '/slides/Slide=Slide9.png',
  '/slides/Slide=Slide10.png',
  '/slides/Slide=Slide11.png',
  '/slides/Slide=Slide12.png',
  '/slides/Slide=Slide13.png',
  '/slides/Slide=Slide14.png',
  '/slides/Slide=Slide15.png',
  '/slides/Slide=Slide16.png',
  '/slides/Slide=Slide17.png',
  '/slides/Slide=Slide18.png',
  '/slides/Slide=Slide19.png',
  '/slides/Slide=Slide20.png',
  '/slides/Slide=Slide21.png',
  '/slides/Slide=Slide22.png',
  '/slides/Slide=Slide23.png',
  '/slides/Slide=Slide24.png',
  '/slides/Slide=Slide25.png',
]

function shuffle(arr) {
  const a = [...arr]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

function pickPreviewSlides() {
  const front = FRONT_SLIDES[Math.floor(Math.random() * FRONT_SLIDES.length)]
  const count = 3 + Math.floor(Math.random() * 5) // 3–7 additional slides
  const rest = shuffle(OTHER_SLIDES).slice(0, count)
  return [front, ...rest]
}

export function TemplateDrawer({ template, onClose, onProceed }) {
  const slides = useMemo(() => pickPreviewSlides(), [template?.id])
  const scrollRef = useRef(null)
  const [currentSlide, setCurrentSlide] = useState(1)

  // Reset to slide 1 when template changes
  useEffect(() => {
    setCurrentSlide(1)
    if (scrollRef.current) scrollRef.current.scrollTop = 0
  }, [template?.id])

  const handlePreviewScroll = useCallback(() => {
    const el = scrollRef.current
    if (!el) return
    const slideHeight = el.scrollHeight / slides.length
    const index = Math.round(el.scrollTop / slideHeight)
    setCurrentSlide(Math.min(index + 1, slides.length))
  }, [slides.length])

  if (!template) return null

  return (
    <motion.div
      className="fixed top-0 bottom-0 right-0 z-40 flex flex-col"
      data-component="TemplateDrawer"
      style={{
        width: DRAWER_WIDTH,
        background: '#FDFDFD',
        borderLeft: '1px solid #DFDFDF',
      }}
      initial={{ x: DRAWER_WIDTH }}
      animate={{ x: 0 }}
      exit={{ x: DRAWER_WIDTH }}
      transition={{ duration: 0.3, ease: easing }}
    >
      {/* Header - aligned with topbar: 18px marginTop + 48px height = 66px to divider */}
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
          Preview
        </span>
        <button
          onClick={onClose}
          className="flex items-center justify-center hover:bg-black/5 rounded-md transition-colors"
          style={{ width: 24, height: 24, flexShrink: 0 }}
        >
          <X size={16} color="#464646" />
        </button>
      </div>

      {/* Body - scrollable */}
      <div className="flex-1 overflow-y-auto" style={{ padding: '19px 16px' }}>
        {/* Slide preview */}
        <div
          style={{
            position: 'relative',
            width: '100%',
            marginBottom: 16,
          }}
        >
          {/* Scrollable slide stack */}
          <div
            ref={scrollRef}
            onScroll={handlePreviewScroll}
            className="preview-scrollbar"
            style={{
              width: '100%',
              maxHeight: 300,
              overflowY: 'auto',
              scrollSnapType: 'y mandatory',
            }}
          >
            {slides.map((src, i) => (
              <div
                key={src}
                style={{
                  width: '100%',
                  scrollSnapAlign: 'start',
                  flexShrink: 0,
                }}
              >
                <img
                  src={src}
                  alt={`Slide ${i + 1}`}
                  draggable={false}
                  style={{
                    display: 'block',
                    width: '100%',
                    height: 'auto',
                  }}
                />
              </div>
            ))}
          </div>

          {/* Counter pill - bottom left */}
          <div
            style={{
              position: 'absolute',
              bottom: 8,
              left: 8,
              background: 'rgba(0, 0, 0, 0.45)',
              backdropFilter: 'blur(4px)',
              borderRadius: 100,
              padding: '2px 10px',
              fontSize: 12,
              fontWeight: 600,
              color: '#FFFFFF',
              fontFamily: "'Open Sans', sans-serif",
              pointerEvents: 'none',
              lineHeight: '20px',
            }}
          >
            {currentSlide}/{slides.length}
          </div>

          {/* Expand button - bottom right */}
          <button
            style={{
              position: 'absolute',
              bottom: 8,
              right: 8,
              width: 28,
              height: 28,
              borderRadius: 6,
              background: 'rgba(0, 0, 0, 0.45)',
              backdropFilter: 'blur(4px)',
              border: 'none',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              transition: 'background 0.15s ease',
            }}
            onMouseEnter={(e) => (e.currentTarget.style.background = 'rgba(0, 0, 0, 0.6)')}
            onMouseLeave={(e) => (e.currentTarget.style.background = 'rgba(0, 0, 0, 0.45)')}
          >
            <Maximize2 size={14} color="#FFFFFF" />
          </button>
        </div>

        {/* Template name */}
        <h3
          className="font-heading font-bold"
          style={{ fontSize: 16, color: '#464646', marginBottom: 8 }}
        >
          {template.name}
        </h3>

        {/* Description */}
        <p
          style={{
            fontFamily: "'Open Sans', sans-serif",
            fontSize: 14,
            color: '#464646',
            lineHeight: 1.5,
            width: '100%',
            marginBottom: 16,
          }}
        >
          {template.description}
        </p>

        {/* Category row */}
        {template.category && (
          <div className="flex items-center gap-2" style={{ marginBottom: 20 }}>
            <Folder size={14} color="#737373" />
            <span style={{ fontSize: 13, color: '#737373', fontFamily: "'Open Sans', sans-serif" }}>
              {template.category.charAt(0).toUpperCase() + template.category.slice(1)}
            </span>
          </div>
        )}

        {/* Sections breakdown */}
        {template.sections && template.sections.length > 0 && (
          <div style={{ marginBottom: 16 }}>
            <h4
              className="font-heading font-bold"
              style={{ fontSize: 14, color: '#464646', marginBottom: 8 }}
            >
              Sections
            </h4>
            <div className="flex flex-col gap-2">
              {template.sections.map((section) => (
                <div
                  key={section.id}
                  className="flex items-center gap-2"
                  style={{
                    padding: '8px 10px',
                    background: '#F5F5F5',
                    borderRadius: 6,
                    fontSize: 13,
                    color: '#464646',
                    fontFamily: "'Open Sans', sans-serif",
                  }}
                >
                  <span style={{ fontWeight: 600 }}>{section.title}</span>
                  <span style={{ color: '#999', marginLeft: 'auto', fontSize: 12 }}>
                    {section.fields?.length || 0} fields
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Footer */}
      <div
        className="flex items-center justify-end px-4 flex-shrink-0"
        style={{
          height: 64,
          background: '#FFFFFF',
          borderTop: '1px solid #DFDFDF',
          borderRadius: '0 0 12px 12px',
        }}
      >
        <button
          onClick={onProceed}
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
          Use this template
        </button>
      </div>
    </motion.div>
  )
}

export { DRAWER_WIDTH }
export default TemplateDrawer
