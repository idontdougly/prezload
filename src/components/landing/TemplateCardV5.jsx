import { motion } from 'framer-motion'
import { CardIcon } from './CardIcon'

// Earthy / desaturated card palettes keyed by template id
const earthToneMap = {
  'strategic-proposal':  { bg: '#E8E0D4', hover: '#F9F7F4', icon: '#8B6914' },
  'status-report':       { bg: '#D4DDD6', hover: '#F4F7F5', icon: '#2D7A4A' },
  'quarterly-report':    { bg: '#D9D4DE', hover: '#F6F4F8', icon: '#6B3FA0' },
  'sales-presentation':  { bg: '#DDE0D4', hover: '#F7F8F4', icon: '#5C7A1F' },
  'marketing-brief':     { bg: '#D4D8DD', hover: '#F4F6F8', icon: '#2E5C8A' },
  'product-roadmap':     { bg: '#E0D8D0', hover: '#F8F6F4', icon: '#9A5B2F' },
  'case-study':          { bg: '#DDD4D4', hover: '#F8F4F4', icon: '#A03A3A' },
}

const fallbackTones = [
  { bg: '#E8E0D4', hover: '#F9F7F4', icon: '#8B6914' },
  { bg: '#D4DDD6', hover: '#F4F7F5', icon: '#2D7A4A' },
  { bg: '#D9D4DE', hover: '#F6F4F8', icon: '#6B3FA0' },
  { bg: '#DDE0D4', hover: '#F7F8F4', icon: '#5C7A1F' },
  { bg: '#D4D8DD', hover: '#F4F6F8', icon: '#2E5C8A' },
  { bg: '#E0D8D0', hover: '#F8F6F4', icon: '#9A5B2F' },
  { bg: '#D4DCD9', hover: '#F4F7F6', icon: '#2A7A6B' },
  { bg: '#DDD4D4', hover: '#F8F4F4', icon: '#A03A3A' },
]

function getPalette(templateId) {
  if (earthToneMap[templateId]) return earthToneMap[templateId]
  let hash = 0
  for (let i = 0; i < templateId.length; i++) hash = ((hash << 5) - hash) + templateId.charCodeAt(i)
  return fallbackTones[Math.abs(hash) % fallbackTones.length]
}

// Lighten a hex colour toward white by a given amount (0–1)
function lighten(hex, amount) {
  const r = parseInt(hex.slice(1, 3), 16)
  const g = parseInt(hex.slice(3, 5), 16)
  const b = parseInt(hex.slice(5, 7), 16)
  const lr = Math.round(r + (255 - r) * amount)
  const lg = Math.round(g + (255 - g) * amount)
  const lb = Math.round(b + (255 - b) * amount)
  return `#${lr.toString(16).padStart(2, '0')}${lg.toString(16).padStart(2, '0')}${lb.toString(16).padStart(2, '0')}`
}

function getIconSquareStyle(palette) {
  return {
    boxSizing: 'border-box',
    width: '56px',
    height: '56px',
    background: palette.bg,
    border: `1px solid ${lighten(palette.bg, 0.25)}`,
    boxShadow: 'none',
    borderRadius: '12px',
    transition: 'box-shadow 0.25s ease',
  }
}

export function TemplateCardV5({
  template,
  index = 0,
  onClick,
  selected = false,
  className = '',
}) {
  const palette = getPalette(template.id)

  return (
    <motion.button
      onClick={onClick}
      data-component="TemplateCardV5"
      className={`
        w-full flex flex-col text-left cursor-pointer
        ${className}
      `}
      style={{
        height: '100%',
        width: '100%',
        backgroundColor: '#FDFDFD',
        borderRadius: '6px',
        padding: '24px',
        border: selected ? '2px solid #1f2937' : '2px solid transparent',
        boxShadow: selected ? 'none' : '0px 0px 0px 1px rgba(41, 48, 56, 0.06), 0px 2px 4px rgba(41, 48, 56, 0.03), 0px 6px 12px rgba(41, 48, 56, 0.03)',
        transition: 'box-shadow 0.25s ease, border-color 0.15s ease',
      }}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ delay: index * 0.05 }}
      whileHover={{ backgroundColor: palette.hover, boxShadow: '0px 0px 0px 1px rgba(41, 48, 56, 0.02), 0px 4px 8px 0px rgba(41, 48, 56, 0.05), 0px 12px 24px 0px rgba(41, 48, 56, 0.05)' }}
    >
      {/* Label at top */}
      <h3
        className="font-heading font-semibold"
        style={{
          fontSize: '18px',
          fontWeight: 600,
          color: '#1a1a1a',
          lineHeight: 1.2,
        }}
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
            color: '#666666',
            width: 'calc(100% - 80px)',
          }}
        >
          {template.description}
        </p>

        {/* Icon square - V4 structure with V1 palette colours */}
        <div
          data-icon-box
          className="flex items-center justify-center"
          style={getIconSquareStyle(palette)}
        >
          <CardIcon size={28} color={palette.icon} />
        </div>
      </div>
    </motion.button>
  )
}

TemplateCardV5.displayName = 'TemplateCardV5'

// Icon styles for chat suggestions when this variant is active
TemplateCardV5.suggestionIconStyles = {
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

export default TemplateCardV5
