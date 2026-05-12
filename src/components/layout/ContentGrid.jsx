import { useState, useEffect, useRef, useCallback } from 'react'
import { motion } from 'framer-motion'
import { ChevronDown } from 'lucide-react'
import { ChevronRightIcon, ChevronLeftIcon } from '../icons/ChevronIcons'
import { TemplateCard } from '../landing/TemplateCard'
import { TemplateCardV2 } from '../landing/TemplateCardV2'
import { TemplateCardV3 } from '../landing/TemplateCardV3'
import { TemplateCardV4 } from '../landing/TemplateCardV4'
import { TemplateCardV5 } from '../landing/TemplateCardV5'
import { TemplateCardV6 } from '../landing/TemplateCardV6'
import { TemplateCardHex } from '../landing/TemplateCardHex'
import { TemplateCardCircle } from '../landing/TemplateCardCircle'
import { templates } from '../../utils/documentTemplates'
import { Slot } from '../../prototype/Slot'

const templateCardVariants = [TemplateCard, TemplateCardV2, TemplateCardV3, TemplateCardV4, TemplateCardV5, TemplateCardV6, TemplateCardHex, TemplateCardCircle]

ContentGrid.displayName = 'CardGrid'

const GAP = 16
const MIN_CARD_WIDTH = 360
const MAX_CARD_WIDTH = 420

export function ContentGrid({ selectedTemplateId, onTemplateClick }) {
  const [mostRelevantPage, setMostRelevantPage] = useState(0)
  const gridRef = useRef(null)
  const [cardsPerPage, setCardsPerPage] = useState(3)
  const [cardWidth, setCardWidth] = useState(400)

  const measureColumns = useCallback(() => {
    const el = gridRef.current
    if (!el) return
    const width = el.offsetWidth
    // How many cards fit at minimum width?
    const cols = Math.max(1, Math.floor((width + GAP) / (MIN_CARD_WIDTH + GAP)))
    // Fluid width: fill the container exactly
    const fluid = (width - (cols - 1) * GAP) / cols
    setCardsPerPage(cols)
    setCardWidth(Math.min(fluid, MAX_CARD_WIDTH))
  }, [])

  useEffect(() => {
    measureColumns()
    const observer = new ResizeObserver(measureColumns)
    if (gridRef.current) observer.observe(gridRef.current)
    return () => observer.disconnect()
  }, [measureColumns])

  // Re-measure when external layout changes (sidebar collapse, drawer open/close)
  useEffect(() => {
    measureColumns()
  }, [selectedTemplateId, measureColumns])

  const totalPages = Math.ceil(templates.length / cardsPerPage)
  const clampedPage = Math.min(mostRelevantPage, totalPages - 1)

  return (
    <div className="p-8" data-component="ContentGrid">
      {/* Most Relevant Section */}
      <section className="mb-8">
        <div className="flex items-center justify-between mb-4">
          <button className="flex items-center gap-2 text-text-high font-medium hover:text-action-blue transition-colors">
            <span>Most relevant</span>
            <ChevronDown className="w-4 h-4" />
          </button>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setMostRelevantPage(p => Math.max(0, p - 1))}
              disabled={mostRelevantPage === 0}
              className={`p-2 rounded-lg border transition-colors ${mostRelevantPage === 0 ? 'border-border text-text-light opacity-30 cursor-not-allowed' : 'border-border bg-sidebar-dark text-white hover:bg-sidebar-hover'}`}
            >
              <ChevronLeftIcon className="w-4 h-4" />
            </button>
            <button
              onClick={() => setMostRelevantPage(p => Math.min(totalPages - 1, p + 1))}
              disabled={mostRelevantPage === totalPages - 1}
              className={`p-2 rounded-lg border transition-colors ${mostRelevantPage === totalPages - 1 ? 'border-border text-text-light opacity-30 cursor-not-allowed' : 'border-border bg-sidebar-dark text-white hover:bg-sidebar-hover'}`}
            >
              <ChevronRightIcon className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div ref={gridRef} style={{ overflow: 'hidden', paddingBottom: 16, marginBottom: -16 }}>
          <motion.div
            style={{
              display: 'flex',
              gap: GAP,
            }}
            animate={{ x: -(clampedPage * cardsPerPage * (cardWidth + GAP)) }}
            transition={{ duration: 0.35, ease: [0.4, 0, 0.2, 1] }}
          >
            {templates.map((template) => {
              return (
                <div key={template.id} style={{ width: cardWidth, flexShrink: 0 }}>
                  <Slot
                    name="template-card"
                    parent="selection-content"
                    variants={templateCardVariants}
                    template={template}
                    onClick={() => onTemplateClick(template)}
                    selected={selectedTemplateId === template.id}
                  />
                </div>
              )
            })}
          </motion.div>
        </div>
      </section>

      {/* All Documents Section */}
      <section>
        <div className="flex items-center justify-between mb-4">
          <button className="flex items-center gap-2 text-text-high font-medium hover:text-action-blue transition-colors">
            <span>All document types</span>
            <ChevronDown className="w-4 h-4" />
          </button>
          <button className="flex items-center gap-2 text-text-medium text-sm hover:text-text-high transition-colors">
            <span>Sort by</span>
            <span className="font-medium text-text-high">Name</span>
            <ChevronDown className="w-4 h-4" />
          </button>
        </div>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: GAP }}>
          {templates.map((template, index) => {
            return (
              <div key={template.id} style={{ width: cardWidth }}>
                <Slot
                  name="template-card"
                  parent="selection-content"
                  variants={templateCardVariants}
                  template={template}
                  index={index}
                  onClick={() => onTemplateClick(template)}
                  selected={selectedTemplateId === template.id}
                />
              </div>
            )
          })}
        </div>
      </section>
    </div>
  )
}
