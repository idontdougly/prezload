import { motion } from 'framer-motion'
import { CardIcon } from './CardIcon'

// Agent document icon (custom SVG)
function AgentIcon({ size = 20, color = 'white' }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <path d="M7 10H13" stroke={color} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
      <path d="M7 14H10.6602" stroke={color} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
      <path d="M21 11.365L21 15.5484C21 17.8231 19.1551 19.668 16.8804 19.668L7.11957 19.668C4.84486 19.668 3 17.8231 3 15.5484L3 8.4516C3 6.1769 4.84486 4.332 7.11957 4.332L13.0236 4.332" stroke={color} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
      <path d="M20.586 6.79559L20.3083 6.69299C19.2614 6.30619 18.436 5.48199 18.0486 4.43659L17.9459 4.15939L17.8431 4.43659C17.4557 5.48199 16.6303 6.30619 15.5834 6.69299L15.3057 6.79559L15.5834 6.89819C16.6303 7.28509 17.4557 8.10929 17.8431 9.15469L17.9459 9.43189L18.0486 9.15469C18.436 8.10929 19.2614 7.28509 20.3083 6.89819L20.586 6.79559Z" stroke={color} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
    </svg>
  )
}

// Template thumbnail placeholder
function TemplateThumbnail() {
  return (
    <svg width="28" height="15.75" viewBox="0 0 160 90" fill="none" style={{ borderRadius: '2px', overflow: 'hidden', flexShrink: 0 }}>
      <rect width="160" height="90" fill="white"/>
      <rect width="160" height="14" fill="#3355F5"/>
      <rect x="8" y="22" width="50" height="5" rx="1" fill="#1a1a1a"/>
      <rect x="8" y="30" width="36" height="3" rx="1" fill="#B0B0B0"/>
      <rect x="60" y="18" width="92" height="52" rx="2" fill="#E5E7EB"/>
      <rect x="60" y="18" width="92" height="52" rx="2" fill="url(#thumb-img-card-v4)"/>
      <rect x="8" y="74" width="44" height="2.5" rx="1" fill="#D1D5DB"/>
      <rect x="8" y="79" width="30" height="2.5" rx="1" fill="#D1D5DB"/>
      <rect x="130" y="72" width="22" height="12" rx="2" fill="#E5E7EB"/>
      <defs>
        <linearGradient id="thumb-img-card-v4" x1="106" y1="18" x2="106" y2="70">
          <stop stopColor="#8B9DAF" stopOpacity="0.3"/>
          <stop offset="1" stopColor="#5A6B7A" stopOpacity="0.4"/>
        </linearGradient>
      </defs>
    </svg>
  )
}

// Icon square style from design spec
const iconSquareStyle = {
  boxSizing: 'border-box',
  width: '56px',
  height: '56px',
  background: 'linear-gradient(180deg, #FAFAFA 0%, #F1F1F1 100%)',
  border: '1px solid #EBEBEB',
  boxShadow: '0px 0px 0px 1px rgba(41, 48, 56, 0.02), 0px 4px 8px rgba(41, 48, 56, 0.05), 0px 12px 24px rgba(41, 48, 56, 0.05)',
  borderRadius: '12px',
}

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

export function TemplateCardV4({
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
      data-component="TemplateCardV4"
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

        {/* Icon square - design spec styling */}
        <div
          className="flex items-center justify-center"
          style={iconSquareStyle}
        >
          <CardIcon size={28} color="#666" />
        </div>
      </div>
    </motion.button>
  )
}

TemplateCardV4.displayName = 'TemplateCardV4'

// Icon styles for chat suggestions when this variant is active (design spec icon square)
TemplateCardV4.suggestionIconStyles = {
  agent: {
    boxSizing: 'border-box',
    width: '56px',
    height: '56px',
    background: 'linear-gradient(180deg, #FAFAFA 0%, #F1F1F1 100%)',
    border: '1px solid #EBEBEB',
    boxShadow: '0px 0px 0px 1px rgba(41, 48, 56, 0.02), 0px 4px 8px rgba(41, 48, 56, 0.05), 0px 12px 24px rgba(41, 48, 56, 0.05)',
    borderRadius: '12px',
    color: '#666',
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

export default TemplateCardV4
