import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { CardMorphGuy } from './CardMorphGuy'
import { getTemplateAppearance } from '../../utils/morphShapes'


export function TemplateCardV6({
  template,
  index = 0,
  onClick,
  selected = false,
  className = '',
}) {
  const { color: morphColor, shapeIndex: morphShape } = getTemplateAppearance(template)
  const [hovered, setHovered] = useState(false)

  return (
    <motion.button
      onClick={onClick}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      data-component="TemplateCardV6"
      className={`
        w-full flex flex-col text-left cursor-pointer
        ${className}
      `}
      style={{
        height: '100%',
        width: '100%',
        borderRadius: '6px',
        padding: '24px',
        border: selected ? '2px solid #1f2937' : '2px solid transparent',
      }}
      initial={{ opacity: 0 }}
      animate={{
        opacity: 1,
        backgroundColor: '#FDFDFD',
        boxShadow: hovered
          ? '0px 0px 0px 1px rgba(41, 48, 56, 0.02), 0px 4px 8px 0px rgba(41, 48, 56, 0.05), 0px 12px 24px 0px rgba(41, 48, 56, 0.05)'
          : selected
            ? 'none'
            : '0px 0px 0px 1px rgba(41, 48, 56, 0.06), 0px 2px 4px rgba(41, 48, 56, 0.03), 0px 6px 12px rgba(41, 48, 56, 0.03)',
      }}
      transition={{ duration: 0.2 }}
    >
      {/* Label at top */}
      <h3
        className="font-heading font-semibold"
        style={{ fontSize: '18px', fontWeight: 600, lineHeight: 1.2, color: '#1a1a1a' }}
      >
        {template.name}
      </h3>

      {/* Flex spacer */}
      <div className="flex-1" />

      {/* Footer: text on left, icon on right */}
      <div
        className="flex justify-between items-end"
        style={{ marginTop: 'auto' }}
      >
        {/* Footer text */}
        <p
          style={{
            fontFamily: "'Open Sans', sans-serif",
            fontSize: '13px',
            lineHeight: 1.3,
            width: 'calc(100% - 80px)',
            color: '#666666',
          }}
        >
          {template.description}
        </p>

        {/* Icon — MorphGuy default, arrow on hover */}
        <div style={{ width: '56px', height: '56px', display: 'flex', alignItems: 'center', justifyContent: 'center', position: 'relative' }}>
          <AnimatePresence initial={false}>
            {hovered ? (
              <motion.div
                key="arrow"
                initial={{ opacity: 0, scale: 0.7 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.7 }}
                transition={{ duration: 0.15 }}
                style={{ position: 'absolute', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
              >
                <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#1a1a1a" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <line x1="5" y1="12" x2="19" y2="12" />
                  <polyline points="12 5 19 12 12 19" />
                </svg>
              </motion.div>
            ) : (
              <motion.div
                key="morph"
                initial={{ opacity: 0, scale: 0.7 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.7 }}
                transition={{ duration: 0.15 }}
                style={{ position: 'absolute', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
              >
                <CardMorphGuy color={morphColor} shapeIndex={morphShape} size={35} />
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </motion.button>
  )
}

TemplateCardV6.displayName = 'TemplateCardV6'

// Icon styles for chat suggestions when this variant is active
TemplateCardV6.suggestionIconStyles = {
  agent: {
    boxSizing: 'border-box',
    width: '56px',
    height: '56px',
    background: 'linear-gradient(180deg, #464646 0%, #323232 100%)',
    border: '1px solid #737373',
    boxShadow: '0px 0px 0px 1px rgba(41, 48, 56, 0.02), 0px 4px 8px rgba(41, 48, 56, 0.05), 0px 12px 24px rgba(41, 48, 56, 0.05)',
    borderRadius: '12px',
    color: 'white',
  },
  template: {
    boxSizing: 'border-box',
    width: '56px',
    height: '56px',
    background: 'linear-gradient(180deg, #FAFAFA 0%, #F1F1F1 100%)',
    border: '1px solid #EBEBEB',
    boxShadow: '0px 0px 0px 1px rgba(41, 48, 56, 0.02), 0px 4px 8px rgba(41, 48, 56, 0.05), 0px 12px 24px rgba(41, 48, 56, 0.05)',
    borderRadius: '12px',
    color: '#737373',
  },
}

export default TemplateCardV6
