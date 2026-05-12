import { CardMorphGuy } from '../landing/CardMorphGuy'
import { getTemplateAppearance } from '../../utils/morphShapes'

const SPARKLE_SVG = (
  <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
    <path d="M45.7619 0C39.5487 16.3019 44.492 34.7506 58.0237 45.7619C41.7218 39.5487 23.2731 44.492 12.2619 58.0237C18.475 41.7218 13.5317 23.2731 0 12.2619C16.3019 18.475 34.7506 13.5317 45.7619 0Z" fill="white" transform="scale(0.2069)"/>
  </svg>
)

const HEADER_FONT = "'Garant', 'Google Sans', 'Plus Jakarta Sans', sans-serif"

/**
 * MiniTemplateCard — compact template chip used in the chat input, suggestion
 * callout, and full-screen chat header.
 *
 * Pass `template={null}` to render the "Create from scratch" fallback.
 */
export function MiniTemplateCard({ template, onClick, selected = false, style = {} }) {
  const appearance = template ? getTemplateAppearance(template) : null

  return (
    <div
      onClick={onClick}
      style={{
        display: 'flex', alignItems: 'center', gap: 8,
        background: selected ? '#F0F3FF' : 'white',
        border: selected ? '1px solid #3355F5' : '1px solid rgba(0,0,0,0.08)',
        borderRadius: 12, padding: '7px 12px 7px 7px',
        boxShadow: '0 1px 4px rgba(0,0,0,0.06)',
        cursor: onClick ? 'pointer' : 'default',
        whiteSpace: 'nowrap',
        ...style,
      }}
    >
      {template ? (
        <div style={{
          width: 22, height: 22, flexShrink: 0,
          display: 'flex', alignItems: 'center', justifyContent: 'center',
        }}>
          <CardMorphGuy color={appearance.color} shapeIndex={appearance.shapeIndex} size={22} />
        </div>
      ) : (
        <div style={{
          width: 22, height: 22, borderRadius: 6, background: '#323232',
          display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
        }}>
          {SPARKLE_SVG}
        </div>
      )}
      <span style={{ fontSize: 13, fontWeight: 600, color: '#323232', fontFamily: HEADER_FONT }}>
        {template ? template.name : 'Create from scratch'}
      </span>
    </div>
  )
}
