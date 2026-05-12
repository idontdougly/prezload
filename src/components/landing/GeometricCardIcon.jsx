// Abstract geometric 2×2 icon compositions for agentic template cards.
// Each variant is a unique arrangement of primitive shapes (circles, quarters,
// D-shapes, teardrops, rectangles) using the template's accent color + a warm neutral.
//
// ViewBox: 44×44. Quadrants: TL (0-20,0-20), TR (24-44,0-20),
//                             BL (0-20,24-44), BR (24-44,24-44)

const NEUTRAL = '#BFB8AD'
const DARK    = '#2E2B27'

// Each variant is a render function that receives { color }
const VARIANTS = [
  // 0 — two circles top, accent quarter bottom-right
  ({ color }) => (
    <>
      <circle cx="10" cy="10" r="10" fill={NEUTRAL} />
      <circle cx="34" cy="10" r="10" fill={NEUTRAL} />
      <path d="M44,44 L44,24 A20,20 0 0,0 24,44 Z" fill={color} />
    </>
  ),

  // 1 — dark wide bar top, neutral square BL, accent D-shape BR
  ({ color }) => (
    <>
      <rect x="0" y="0" width="44" height="19" rx="9.5" fill={DARK} />
      <rect x="0" y="25" width="19" height="19" rx="3" fill={NEUTRAL} />
      <path d="M25,25 C44,25 44,44 25,44 Z" fill={color} />
    </>
  ),

  // 2 — twin teardrops left (neutral), twin D-shapes right (accent)
  ({ color }) => (
    <>
      <path d="M10,0 C18,2 20,10 10,20 C0,10 2,2 10,0 Z" fill={NEUTRAL} />
      <path d="M10,24 C18,26 20,34 10,44 C0,34 2,26 10,24 Z" fill={NEUTRAL} />
      <path d="M25,0 C44,0 44,20 25,20 Z" fill={color} />
      <path d="M25,24 C44,24 44,44 25,44 Z" fill={color} />
    </>
  ),

  // 3 — neutral quarter top-right, accent square bottom-left
  ({ color }) => (
    <>
      <path d="M44,0 L24,0 A20,20 0 0,1 44,20 Z" fill={NEUTRAL} />
      <rect x="0" y="24" width="20" height="20" rx="4" fill={color} />
    </>
  ),

  // 4 — neutral circle TL, accent circle BR (diagonal pair)
  ({ color }) => (
    <>
      <circle cx="10" cy="10" r="10" fill={NEUTRAL} />
      <circle cx="34" cy="34" r="10" fill={color} />
    </>
  ),

  // 5 — neutral wide bar top, accent small square BR
  ({ color }) => (
    <>
      <rect x="0" y="0" width="44" height="19" rx="9.5" fill={NEUTRAL} />
      <rect x="24" y="25" width="20" height="19" rx="4" fill={color} />
    </>
  ),

  // 6 — neutral tall pill left, accent tall D-shape right
  ({ color }) => (
    <>
      <rect x="0" y="0" width="18" height="44" rx="9" fill={NEUTRAL} />
      <path d="M24,0 C44,0 44,44 24,44 Z" fill={color} />
    </>
  ),

  // 7 — circle TL + quarter TR (neutral), accent wide bar bottom
  ({ color }) => (
    <>
      <circle cx="10" cy="10" r="10" fill={NEUTRAL} />
      <path d="M44,0 L24,0 A20,20 0 0,1 44,20 Z" fill={NEUTRAL} />
      <rect x="0" y="25" width="44" height="19" rx="9.5" fill={color} />
    </>
  ),

  // 8 — neutral quarter TL, accent teardrop BR
  ({ color }) => (
    <>
      <path d="M0,0 L20,0 A20,20 0 0,1 0,20 Z" fill={NEUTRAL} />
      <path d="M34,24 C42,26 44,34 34,44 C24,34 26,26 34,24 Z" fill={color} />
    </>
  ),
]

export function GeometricCardIcon({ variant = 0, color, size = 44 }) {
  const Composition = VARIANTS[((variant % VARIANTS.length) + VARIANTS.length) % VARIANTS.length]
  return (
    <svg width={size} height={size} viewBox="0 0 44 44" fill="none">
      <Composition color={color} />
    </svg>
  )
}

export default GeometricCardIcon
