import { motion } from 'framer-motion'
import { CardIcon } from './CardIcon'

// Agent document icon (custom SVG)
function AgentIcon({ size = 20, color = '#666' }) {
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
    <svg width="24" height="13.5" viewBox="0 0 160 90" fill="none" style={{ borderRadius: '2px', overflow: 'hidden', flexShrink: 0 }}>
      <rect width="160" height="90" fill="white"/>
      <rect width="160" height="14" fill="#3355F5"/>
      <rect x="8" y="22" width="50" height="5" rx="1" fill="#1a1a1a"/>
      <rect x="8" y="30" width="36" height="3" rx="1" fill="#B0B0B0"/>
      <rect x="60" y="18" width="92" height="52" rx="2" fill="#E5E7EB"/>
      <rect x="60" y="18" width="92" height="52" rx="2" fill="url(#thumb-img-card-v3)"/>
      <rect x="8" y="74" width="44" height="2.5" rx="1" fill="#D1D5DB"/>
      <rect x="8" y="79" width="30" height="2.5" rx="1" fill="#D1D5DB"/>
      <rect x="130" y="72" width="22" height="12" rx="2" fill="#E5E7EB"/>
      <defs>
        <linearGradient id="thumb-img-card-v3" x1="106" y1="18" x2="106" y2="70">
          <stop stopColor="#8B9DAF" stopOpacity="0.3"/>
          <stop offset="1" stopColor="#5A6B7A" stopOpacity="0.4"/>
        </linearGradient>
      </defs>
    </svg>
  )
}

export function TemplateCardV3({
  template,
  index = 0,
  onClick,
  selected = false,
  className = '',
}) {
  return (
    <motion.button
      onClick={onClick}
      data-component="TemplateCardV3"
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
      whileHover={{ boxShadow: '0px 0px 0px 1px rgba(41, 48, 56, 0.02), 0px 4px 8px 0px rgba(41, 48, 56, 0.05), 0px 12px 24px 0px rgba(41, 48, 56, 0.05)' }}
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

        {/* Icon container */}
        <div
          className="flex items-center justify-center"
          style={{
            background: '#F5F5F5',
            borderRadius: '12px',
            width: '40px',
            height: '40px',
          }}
        >
          <CardIcon size={20} color="#999" />
        </div>
      </div>
    </motion.button>
  )
}

TemplateCardV3.displayName = 'TemplateCardV3'

// Icon styles for chat suggestions when this variant is active (all white/neutral)
TemplateCardV3.suggestionIconStyles = {
  agent: {
    background: '#F5F5F5',
    border: 'none',
    borderRadius: '12px',
    boxShadow: 'none',
    color: '#999',
  },
  template: {
    background: '#F5F5F5',
    border: 'none',
    borderRadius: '12px',
    boxShadow: 'none',
    color: '#999',
  },
}

export default TemplateCardV3
