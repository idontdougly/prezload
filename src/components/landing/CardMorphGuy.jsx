// Static mini MorphGuy for agentic template card icons.
// Uses the shared AGENT_SHAPES array + MORPH_CONFIG from morphShapes.js.
// Pass `shapeIndex` (0–20) and `color` — all geometry is universal.

import { AGENT_SHAPES, MORPH_CONFIG } from '../../utils/morphShapes'

function darkenColor(hex, factor = 0.78) {
  const r = parseInt(hex.slice(1, 3), 16)
  const g = parseInt(hex.slice(3, 5), 16)
  const b = parseInt(hex.slice(5, 7), 16)
  const ch = n => Math.round(Math.max(0, n * factor)).toString(16).padStart(2, '0')
  return `#${ch(r)}${ch(g)}${ch(b)}`
}

export function CardMorphGuy({ color, shapeIndex = 0, size = 44 }) {
  const path = AGENT_SHAPES[shapeIndex] ?? AGENT_SHAPES[0]
  const { shadow, eyeCy, eyeL, eyeR, eyeRx } = MORPH_CONFIG
  const shadowColor = darkenColor(color)
  // The hexagon body starts at y=54 vs ~y=40 for other shapes, so nudge
  // the face elements down a bit so they sit naturally inside the body.
  const faceOffset = shapeIndex === 0 ? 12 : 0

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 180 220"
      preserveAspectRatio="xMidYMid meet"
      fill="none"
    >
      <path d={path} fill={color} />
      <rect
        x={shadow.x} y={shadow.y + faceOffset}
        width={shadow.width} height={shadow.height}
        rx={shadow.rx}
        fill={shadowColor}
      />
      <ellipse cx={eyeL} cy={eyeCy + faceOffset} rx={eyeRx} ry={eyeRx} fill="black" />
      <ellipse cx={eyeR} cy={eyeCy + faceOffset} rx={eyeRx} ry={eyeRx} fill="black" />
    </svg>
  )
}

export default CardMorphGuy
