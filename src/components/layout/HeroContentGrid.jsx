import { useState, useEffect, useRef, useCallback } from 'react'
import { interpolate as flubberInterpolate } from 'flubber'
import { motion, AnimatePresence, useAnimate, useMotionValue, animate as fmAnimate } from 'framer-motion'
import { templates } from '../../utils/documentTemplates'
import { AGENT_SHAPES, MORPH_CONFIG, getTemplateAppearance } from '../../utils/morphShapes'
import { Slot } from '../../prototype/Slot'
import { useSlotRegistry } from '../../prototype/SlotRegistry'
import { TemplateCard } from '../landing/TemplateCard'
import { TemplateCardV2 } from '../landing/TemplateCardV2'
import { TemplateCardV3 } from '../landing/TemplateCardV3'
import { TemplateCardV4 } from '../landing/TemplateCardV4'
import { TemplateCardV5 } from '../landing/TemplateCardV5'
import { TemplateCardV6 } from '../landing/TemplateCardV6'
import { TemplateCardHex } from '../landing/TemplateCardHex'
import { TemplateCardCircle } from '../landing/TemplateCardCircle'
import { useDocument, STAGES } from '../../contexts/DocumentContext'
import { useCallout } from '../../contexts/CalloutContext'
import { MiniTemplateCard } from '../shared/MiniTemplateCard'

const templateCardVariants = [TemplateCard, TemplateCardV2, TemplateCardV3, TemplateCardV4, TemplateCardV5, TemplateCardV6, TemplateCardHex, TemplateCardCircle]

const agenticTemplates = templates.filter(t => t.type === 'aiQuestion')

const ease = [0.22, 1, 0.36, 1]
const SHAPE_COLORS = ['#C7A65D', '#4A61ED', '#464646', '#898989', '#95A3F4']

const GAP = 16
const MIN_CARD_WIDTH = 360
const MAX_CARD_WIDTH = 420

const DOC_TYPES = [
  'Quarterly business review deck',
  'Board presentation',
  'Go-to-market presentation',
  'Performance review deck',
  'Sales pitch',
  'Investor presentation',
  'Product launch deck',
  'Annual strategy presentation',
  'Budget proposal deck',
  'Competitive analysis presentation',
  'Executive briefing deck',
  'Partnership proposal presentation',
  'Marketing campaign deck',
  'Product roadmap presentation',
  'Customer success review deck',
  'Team offsite presentation',
  'New hire orientation deck',
]

const DOC_TYPE_COLORS = (() => {
  const colors = []
  let lastColor = null
  for (let i = 0; i < DOC_TYPES.length; i++) {
    const available = SHAPE_COLORS.filter(c => c !== lastColor)
    const color = available[i % available.length]
    colors.push(color)
    lastColor = color
  }
  return colors
})()

const DOC_TYPE_ROTATIONS = DOC_TYPES.map((_, i) => ((i * 5 + 2) % 7) - 3)

function LogoIcon() {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 19.37 36" style={{ width: '20px', height: '36px', flexShrink: 0, overflow: 'visible' }}>
      <style dangerouslySetInnerHTML={{ __html: `
        .hg-logo { fill: currentColor; stroke-width: 0px; }
      `}} />
      <path className="hg-logo" d="M13.76,21.64 C12.39,23.01 11.53,24.91 11.53,27.01 C11.53,27.01 11.53,28.59 11.53,28.59 C11.53,28.59 19.14,28.59 19.14,28.59 C19.14,28.59 19.14,19.43 19.14,19.43 C17.04,19.43 15.14,20.28 13.76,21.65Z"/>
      <g><path className="hg-logo" d="M11.5.21v8.73c0,4.21,3.42,7.62,7.64,7.62V7.83c0-4.21-3.42-7.62-7.64-7.62Z"/></g>
      <g><path className="hg-logo" d="M5.62,14.34 C6.99,12.97 7.85,11.07 7.85,8.97 C7.85,8.97 7.85,7.39 7.85,7.39 C7.85,7.39 0.24,7.39 0.24,7.39 C0.24,7.39 0.24,16.55 0.24,16.55 C2.34,16.55 4.24,15.70 5.62,14.33Z"/></g>
      <g><path className="hg-logo" d="M7.87,35.77 C7.87,35.77 7.87,27.04 7.87,27.04 C7.87,22.83 4.45,19.42 0.23,19.42 C0.23,19.42 0.23,28.15 0.23,28.15 C0.23,32.36 3.65,35.77 7.87,35.77Z"/></g>
    </svg>
  )
}

function RotatingDocTypes() {
  const [index, setIndex] = useState(0)

  useEffect(() => {
    const interval = setInterval(() => {
      setIndex(prev => (prev + 1) % DOC_TYPES.length)
    }, 3000)
    return () => clearInterval(interval)
  }, [])

  const stack = []
  for (let i = 0; i <= index; i++) {
    const offset = index - i
    stack.push({
      label: DOC_TYPES[i],
      color: DOC_TYPE_COLORS[i],
      rotation: DOC_TYPE_ROTATIONS[i],
      offset,
      isCurrent: offset === 0,
    })
  }

  return (
    <div style={{ position: 'relative', height: '48px', minWidth: '380px', display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
      {stack.map(({ label, color, rotation, offset, isCurrent }) => (
        <motion.div
          key={label}
          className="font-heading"
          initial={{ clipPath: 'inset(0 100% 0 0)' }}
          animate={{
            clipPath: 'inset(0 0% 0 0)',
            scale: Math.max(isCurrent ? 1 : 1 - offset * 0.08, 0),
          }}
          transition={{
            clipPath: { duration: 0.6, ease },
            scale: { duration: 0.5, ease },
          }}
          style={{
            position: 'absolute',
            background: color,
            color: 'white',
            padding: '4px 16px',
            borderRadius: '8px',
            fontSize: '30px',
            fontWeight: 700,
            whiteSpace: 'nowrap',
            rotate: `${rotation}deg`,
            zIndex: isCurrent ? 100 : 100 - offset,
          }}
        >
          {label}
        </motion.div>
      ))}
    </div>
  )
}


// Shared eye-tracking, jump, and blink logic for all characters
function useBodyTracking({ containerRef, bodyScope, animate, calloutActive = false }) {
  const isJumping = useRef(false)
  const lastMouseRef = useRef({ x: 0, y: 0 })
  const lookTimerRef = useRef(null)
  const activeInputRef = useRef(null)
  const inputActiveRef = useRef(false)
  const caretRafRef = useRef(null)
  const idleTimerRef = useRef(null)
  const eyeTargetRef = useRef({ shadow: { x: 0, y: 0 }, pupil: { x: 0, y: 0 } })
  const eyeSpringRafRef = useRef(null)
  const isIdleRef = useRef(false)
  const calloutActiveRef = useRef(false)
  const [blinkScale, setBlinkScale] = useState(1)
  const [shadowOffset, setShadowOffset] = useState({ x: 0, y: 0 })
  const [pupilOffset, setPupilOffset] = useState({ x: 0, y: 0 })

  // Returns SVG-unit offsets toward a target point
  const getOffsets = useCallback((targetX, targetY) => {
    const el = containerRef.current
    if (!el) return { shadow: { x: 0, y: 0 }, pupil: { x: 0, y: 0 } }
    const rect = el.getBoundingClientRect()
    const cx = rect.left + rect.width / 2
    const cy = rect.top + rect.height / 2
    const dx = targetX - cx
    const dy = targetY - cy
    const dist = Math.sqrt(dx * dx + dy * dy) || 1
    const nx = dx / dist
    const ny = dy / dist
    const intensity = Math.min(dist / 200, 1)
    return {
      shadow: { x: nx * intensity * 12, y: ny * intensity * 12 },
      pupil:  { x: nx * intensity * 22, y: ny * intensity * 22 },
    }
  }, [containerRef])

  // Derive the pixel position of the text caret inside an input/textarea
  const getCaretPos = useCallback((inputEl) => {
    try {
      const rect = inputEl.getBoundingClientRect()
      const style = window.getComputedStyle(inputEl)
      const isTextarea = inputEl.tagName === 'TEXTAREA'
      const caretIndex = inputEl.selectionStart || 0
      const value = inputEl.value || ''

      if (isTextarea || parseFloat(style.height) > parseFloat(style.lineHeight) * 1.5) {
        const mirror = document.createElement('div')
        Object.assign(mirror.style, {
          position: 'fixed', visibility: 'hidden', pointerEvents: 'none',
          left: rect.left + 'px', top: rect.top + 'px', width: rect.width + 'px',
          padding: style.padding, font: style.font, lineHeight: style.lineHeight,
          whiteSpace: 'pre-wrap', wordWrap: 'break-word', boxSizing: style.boxSizing, overflow: 'hidden',
        })
        const before = document.createTextNode(value.substring(0, caretIndex))
        const marker = document.createElement('span')
        marker.textContent = '\u200b'
        mirror.appendChild(before)
        mirror.appendChild(marker)
        document.body.appendChild(mirror)
        const markerRect = marker.getBoundingClientRect()
        document.body.removeChild(mirror)
        return { x: markerRect.left, y: markerRect.top + markerRect.height / 2 }
      } else {
        const canvas = document.createElement('canvas')
        const ctx = canvas.getContext('2d')
        ctx.font = `${style.fontWeight} ${style.fontSize} ${style.fontFamily}`
        const textWidth = ctx.measureText(value.substring(0, caretIndex)).width
        const paddingLeft = parseFloat(style.paddingLeft) || 0
        const x = Math.max(rect.left, Math.min(rect.right,
          rect.left + paddingLeft + textWidth - (inputEl.scrollLeft || 0)
        ))
        return { x, y: rect.top + rect.height / 2 }
      }
    } catch {
      const r = inputEl.getBoundingClientRect()
      return { x: r.left + r.width / 2, y: r.top + r.height / 2 }
    }
  }, [])

  const startEyeSpring = useCallback(() => {
    if (eyeSpringRafRef.current) return
    const LERP = 0.18
    const tick = () => {
      const target = eyeTargetRef.current
      setShadowOffset(prev => ({ x: prev.x + (target.shadow.x - prev.x) * LERP, y: prev.y + (target.shadow.y - prev.y) * LERP }))
      setPupilOffset(prev => ({ x: prev.x + (target.pupil.x - prev.x) * LERP, y: prev.y + (target.pupil.y - prev.y) * LERP }))
      eyeSpringRafRef.current = requestAnimationFrame(tick)
    }
    eyeSpringRafRef.current = requestAnimationFrame(tick)
  }, [])

  const stopEyeSpring = useCallback(() => {
    cancelAnimationFrame(eyeSpringRafRef.current)
    eyeSpringRafRef.current = null
  }, [])

  useEffect(() => {
    const handleMouseMove = (e) => {
      lastMouseRef.current = { x: e.clientX, y: e.clientY }
      if (inputActiveRef.current || calloutActiveRef.current) return
      const { shadow, pupil } = getOffsets(e.clientX, e.clientY)
      setShadowOffset(shadow)
      setPupilOffset(pupil)
    }
    window.addEventListener('mousemove', handleMouseMove)
    return () => window.removeEventListener('mousemove', handleMouseMove)
  }, [getOffsets])

  const jump = useCallback(async () => {
    if (isJumping.current) return
    isJumping.current = true
    const el = bodyScope.current
    await animate(el, { scaleX: 1.1, scaleY: 0.88, y: 4 }, { duration: 0.1, ease: [0.4, 0, 1, 1] })
    await animate(el, { scaleX: 0.86, scaleY: 1.18, y: -28 }, { duration: 0.2, ease: [0.2, 0, 0.3, 1] })
    await animate(el, { scaleX: 0.92, scaleY: 1.08, y: -30 }, { duration: 0.12, ease: 'easeOut' })
    await animate(el, { scaleX: 1.12, scaleY: 0.86, y: 0 }, { duration: 0.17, ease: [0.6, 0, 1, 0.8] })
    await animate(el, { scaleX: 1, scaleY: 1, y: -5 }, { duration: 0.11, ease: [0.2, 0, 0.4, 1] })
    await animate(el, { y: 0 }, { duration: 0.09, ease: [0.4, 0, 1, 1] })
    await animate(el, { y: -2 }, { duration: 0.08, ease: [0.2, 0, 0.4, 1] })
    await animate(el, { y: 0 }, { duration: 0.08, ease: [0.4, 0, 1, 1] })
    isJumping.current = false
  }, [animate, bodyScope])

  useEffect(() => {
    const lookAtUser = () => { isIdleRef.current = true; eyeTargetRef.current = { shadow: { x: 0, y: -3 }, pupil: { x: 0, y: -6 } } }
    const resetIdleTimer = () => { isIdleRef.current = false; clearTimeout(idleTimerRef.current); idleTimerRef.current = setTimeout(lookAtUser, 1000) }
    const updateFromCaret = () => {
      if (caretRafRef.current) return
      resetIdleTimer()
      caretRafRef.current = requestAnimationFrame(() => {
        caretRafRef.current = null
        const inputEl = activeInputRef.current
        if (!inputEl) return
        const pos = getCaretPos(inputEl)
        eyeTargetRef.current = getOffsets(pos.x, pos.y)
      })
    }
    const handleFocusIn = (e) => {
      if (e.target.tagName !== 'INPUT' && e.target.tagName !== 'TEXTAREA') return
      if (e.target.dataset.noJump) return
      activeInputRef.current = e.target
      inputActiveRef.current = true
      startEyeSpring()
      eyeTargetRef.current = { shadow: { x: 0, y: -3 }, pupil: { x: 0, y: -6 } }
      clearTimeout(lookTimerRef.current)
      lookTimerRef.current = setTimeout(updateFromCaret, 450)
      e.target.addEventListener('input', updateFromCaret)
      e.target.addEventListener('keyup', updateFromCaret)
      e.target.addEventListener('click', updateFromCaret)
      jump()
    }
    const handleFocusOut = (e) => {
      if (e.target.tagName !== 'INPUT' && e.target.tagName !== 'TEXTAREA') return
      if (e.target.dataset.noJump) return
      e.target.removeEventListener('input', updateFromCaret)
      e.target.removeEventListener('keyup', updateFromCaret)
      e.target.removeEventListener('click', updateFromCaret)
      clearTimeout(lookTimerRef.current)
      clearTimeout(idleTimerRef.current)
      activeInputRef.current = null
      inputActiveRef.current = false
      isIdleRef.current = false
      stopEyeSpring()
    }
    document.addEventListener('focusin', handleFocusIn)
    document.addEventListener('focusout', handleFocusOut)
    return () => {
      document.removeEventListener('focusin', handleFocusIn)
      document.removeEventListener('focusout', handleFocusOut)
    }
  }, [jump, getOffsets, getCaretPos, startEyeSpring, stopEyeSpring])

  useEffect(() => {
    const singleBlink = async () => { setBlinkScale(0.05); await new Promise(r => setTimeout(r, 100)); setBlinkScale(1) }
    const blink = async () => {
      await singleBlink()
      if (Math.random() < 0.3) { await new Promise(r => setTimeout(r, 120)); await singleBlink() }
    }
    const schedule = () => {
      const delay = 2500 + Math.random() * 3500
      const id = setTimeout(() => { blink().then(() => { timerRef.current = schedule() }) }, delay)
      return id
    }
    const timerRef = { current: schedule() }
    return () => clearTimeout(timerRef.current)
  }, [])

  // Callout override: look at card then back at user, repeat until dismissed
  useEffect(() => {
    calloutActiveRef.current = calloutActive
    if (!calloutActive) return

    // Compute look direction from actual container position toward popout
    const el = containerRef.current
    const rect = el?.getBoundingClientRect()
    // Hardcoded diagonal down-left direction (nx≈-0.6, ny≈0.8)
    const LOOK_AT_CARD = { shadow: { x: -7, y: 10 }, pupil: { x: -13, y: 18 } }
    const LOOK_AT_USER = { shadow: { x: 0, y: -3 }, pupil: { x: 0, y: -6 } }
    const rand = (min, max) => min + Math.random() * (max - min)
    let cancelled = false

    startEyeSpring()

    const loop = async () => {
      eyeTargetRef.current = LOOK_AT_CARD
      await new Promise(r => setTimeout(r, rand(1400, 2600)))
      while (!cancelled) {
        eyeTargetRef.current = LOOK_AT_USER
        await new Promise(r => setTimeout(r, rand(1150, 2300)))
        if (cancelled) break
        eyeTargetRef.current = LOOK_AT_CARD
        await new Promise(r => setTimeout(r, rand(1400, 2900)))
      }
    }
    loop()

    return () => { cancelled = true }
  }, [calloutActive, startEyeSpring]) // eslint-disable-line react-hooks/exhaustive-deps

  return { shadowOffset, pupilOffset, blinkScale, inputActiveRef, isIdleRef, jump }
}

// Shared star animation: bounce-in on a random timer, only while user is actively typing
function useStarAnimation(animateStar, starScope, inputActiveRef, isIdleRef) {
  useEffect(() => {
    const schedule = () => {
      const delay = 4000 + Math.random() * 5000
      const id = setTimeout(async () => {
        const el = starScope.current
        if (!el || !inputActiveRef.current || isIdleRef.current) { starTimerRef.current = schedule(); return }
        await animateStar(el, { scale: 1.35, opacity: 1 }, { duration: 0.22, ease: [0.2, 0, 0.3, 1] })
        await animateStar(el, { scale: 0.88 }, { duration: 0.12, ease: 'easeOut' })
        await animateStar(el, { scale: 1.08 }, { duration: 0.1, ease: [0.2, 0, 0.4, 1] })
        await animateStar(el, { scale: 1.0 }, { duration: 0.09, ease: 'easeOut' })
        await new Promise(r => setTimeout(r, 2200))
        await animateStar(el, { scale: 0.3, opacity: 0 }, { duration: 0.32, ease: 'easeIn' })
        starTimerRef.current = schedule()
      }, delay)
      return id
    }
    const starTimerRef = { current: schedule() }
    return () => clearTimeout(starTimerRef.current)
  }, [animateStar, starScope, inputActiveRef, isIdleRef])
}

const blinkStyle = (blinkScale) => ({
  transformBox: 'fill-box', transformOrigin: 'center',
  transform: `scaleY(${blinkScale})`,
  transition: blinkScale < 1 ? 'transform 0.07s ease-in' : 'transform 0.1s ease-out',
})

const MORPH_TRANSITION = { duration: 0.5, ease: [0.4, 0, 0.2, 1] }

// Shape paths + eye/shadow config imported from src/utils/morphShapes.js
// All shapes share viewBox "0 0 180 220" and a single geometry config.

// MORPH_CONFIG.star covers ~58×58 units; half-size for centering:
const STAR_HALF = 29

// ─── Shared constants (also used by SphereStarField / variant 4) ─────────────
const SPHERE_CX = 90
const SPHERE_CY = 110  // eye/face center: eyeCy=110 (shadow center is y=82+54/2=109)
const ORB_PHI   = (1 + Math.sqrt(5)) / 2   // golden ratio

// ─── Logo body shape (variant 3 / Circle view) ───────────────────────────────
// The six-path logo scaled to fit the MorphGuy body area (y 40–220, x 0–180).
// At scale = 180/326 the 174×326 artwork becomes 96×180 SVG units,
// centred horizontally at x = 90 — exactly matching the body centre.
// Shadow and eyes sit on top at their normal positions.
const CIRCLE_BODY_BLUE = '#95A3F4'
// Scale anchored at the body centre (90, 130) so enlarging doesn't shift anything.
// Base scale fits the 174×326 artwork into the 180-unit body height; ×1.56 makes it 56% bigger (30% + extra 20%).
const LOGO_SCALE = (180 / 326) * 1.56         // ≈ 0.8614
const LOGO_TX    = 90 - (174 / 2) * LOGO_SCALE  // keeps horizontal centre at x=90
const LOGO_TY    = 130 - (326 / 2) * LOGO_SCALE // keeps vertical centre at y=130

function LogoBodyShape({ color }) {
  return (
    <g transform={`translate(${LOGO_TX.toFixed(2)},${LOGO_TY.toFixed(2)}) scale(${LOGO_SCALE.toFixed(5)})`} fill={color}>
      <path d="M65.1275 119.476C37.4034 147.145 20 185.519 20 227.931V259.842H147C161.912 259.842 174 247.753 174 232.842V74.8417C131.503 74.8417 93.0539 92.0087 65.1275 119.678V119.476Z" />
      <path d="M109.561 0.0198882C106.26 -0.260041 103.564 2.45296 103.564 5.76667V79.7917C103.564 118.383 134.958 149.642 173.695 149.642L174 69.8417C174 33.2618 145.52 3.06845 109.561 0.0198882Z" />
      <path d="M115.942 206.207C145.466 178.538 164 140.165 164 97.7522V65.8417H27C12.0883 65.8417 0 77.93 0 92.8417V250.842C45.2562 250.842 86.2024 233.675 115.942 206.005V206.207Z" />
      <path d="M65.0021 325.487C68.3045 325.759 71 323.047 71 319.733V245.708C71 207.117 39.2676 175.858 0.112482 175.858L0 255.842C0 292.443 28.644 322.485 65.0021 325.487Z" />
      <path d="M103.5 49.8416C103.5 57.8417 96 65.8417 88 65.8417L90.5 75.6803L111.628 81.3416L120 66.8417C114.5 58.175 103.5 42.2416 103.5 49.8416Z" />
      <path d="M70.5 273.842C70.5 265.842 77 259.842 85 259.842L82.5 250.503L61.3716 244.842L53 259.342C58.5 268.008 70.5 281.442 70.5 273.842Z" />
    </g>
  )
}

// ─── True 3-D Sphere Rotation ────────────────────────────────────────────────
// Each star lives at a fixed 3-D position inside a sphere.  Every frame the
// whole sphere rotates around a tilted axis; each star's 3-D position is
// recomputed via Rodrigues' rotation formula, then projected orthographically
// to 2-D.  z-depth drives scale, opacity, and color — all interpolated
// continuously every frame so there are no stepped or discrete transitions.
// Back-to-front z-sort (painter's algorithm) means front stars correctly
// occlude back stars, selling the volumetric 3-D illusion.
//
// The sphere radius (SPIN_R) is ~1.77× the normal body radius so the orb visibly
// extends beyond the MorphGuy container.  The container layout size is unchanged —
// the SVG has overflow:visible so stars render outside the SVG viewport without
// affecting surrounding layout.

const SPIN_PERIOD = 22   // seconds per full revolution
const SPIN_R      = 115  // ~1.77× the body radius (65) — extends beyond container
const SPIN_AXIS   = {    // tilted 30° from the y/down axis toward x/right
  x: Math.sin(30 * Math.PI / 180),  // 0.500
  y: Math.cos(30 * Math.PI / 180),  // 0.866
  z: 0,
}

// Rodrigues' rotation: rotate vector v around unit-vector k by angle theta
function rodriguezRotate(v, k, theta) {
  const c = Math.cos(theta), s = Math.sin(theta)
  const dot = k.x * v.x + k.y * v.y + k.z * v.z
  return {
    x: v.x * c + (k.y * v.z - k.z * v.y) * s + k.x * dot * (1 - c),
    y: v.y * c + (k.z * v.x - k.x * v.z) * s + k.y * dot * (1 - c),
    z: v.z * c + (k.x * v.y - k.y * v.x) * s + k.z * dot * (1 - c),
  }
}

// Continuous color lerp: darker blue (back) → light sky blue (front)
// Gradient tuned to match the #90C4FF eye-shadow tone at mid-depth.
// t = 0 (back, z = -SPIN_R) … 1 (front, z = +SPIN_R), recomputed every frame.
// No opacity variation — depth is conveyed solely by color + size.
function spinStarColor(t) {
  // Back: #3B78BC (59, 120, 188)  →  Front: #C8E3FF (200, 227, 255)
  const r = Math.round(59  + (200 - 59)  * t)
  const g = Math.round(120 + (227 - 120) * t)
  const b = Math.round(188 + (255 - 188) * t)
  return `rgb(${r},${g},${b})`
}

// Blend an rgb() string toward white by `amount` (0 = unchanged, 1 = pure white).
function blendToWhite(rgbStr, amount) {
  const m = rgbStr.match(/rgb\((\d+),(\d+),(\d+)\)/)
  if (!m) return rgbStr
  const r = +m[1], g = +m[2], b = +m[3]
  return `rgb(${Math.round(r + (255-r)*amount)},${Math.round(g + (255-g)*amount)},${Math.round(b + (255-b)*amount)})`
}

// Three discrete base sizes — small / medium / large — assigned by i % 3 so
// all three sizes appear throughout the sphere (not concentrated at any radius).
const SPIN_BASE_SIZES = [0.32, 0.52, 0.70]  // small, medium, large

// 50 stars.
// Direction: Fibonacci sphere — the most uniform angular distribution possible.
// Radius:    cube-root sampling — gives uniform VOLUME density (correct math for
//            a sphere: more stars near the outer shell where volume is greatest).
// Together these give a clean circular silhouette with no clumping or banding.
const SPIN_STAR_COUNT = 50

const SPIN_STARS = Array.from({ length: SPIN_STAR_COUNT }, (_, i) => {
  // Fibonacci sphere for direction
  const theta = Math.acos(1 - 2 * (i + 0.5) / SPIN_STAR_COUNT)
  const phi   = 2 * Math.PI * i / ORB_PHI
  // Cube-root radial for uniform volume density
  const r     = SPIN_R * Math.cbrt((i + 0.5) / SPIN_STAR_COUNT)

  return {
    id:        i,
    pos0:      {
      x: r * Math.sin(theta) * Math.cos(phi),
      y: r * Math.sin(theta) * Math.sin(phi),
      z: r * Math.cos(theta),
    },
    baseScale: SPIN_BASE_SIZES[i % 3],
  }
})

// ─── Seeded PRNG (mulberry32) ─────────────────────────────────────────────────
// Deterministic fill placement — same result every page load so visual tuning
// doesn't shift the stars underneath you. Change FILL_SEED to retune.
function mulberry32(seed) {
  return function() {
    seed |= 0; seed = seed + 0x6D2B79F5 | 0
    let t = Math.imul(seed ^ seed >>> 15, 1 | seed)
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t
    return ((t ^ t >>> 14) >>> 0) / 4294967296
  }
}

// ─── Variant 4: 10 outer-shell fill stars targeting silhouette gaps ───────────
// The silhouette is defined only by stars near the outer shell — interior stars
// are hidden. The previous fill used volumetric random radii, so most fill stars
// landed inside and did nothing for the outline. Fix: constrain fill stars to
// r ∈ [0.88, 1.0] × SPIN_R so they actually close visible gaps.
//
// Algorithm:
//  1. Collect unit directions of base stars already on the outer shell (r > 0.85R).
//  2. Generate 500 seeded-random unit-vector candidates on the sphere surface.
//  3. Greedy max-min on angular distance (1 − dot, monotonic with angle): pick the
//     candidate whose nearest outer-shell neighbour is farthest away. After each
//     pick, add it to the neighbour set so subsequent picks target different gaps.
//  4. Apply a small (~4°) angular jitter to the winner before placing so the result
//     reads organic rather than surgically centred.
//  5. Assign a random radius in [0.88, 1.0] × SPIN_R.
const SPIN_FILL_COUNT   = 10
const FILL_SEED         = 0x5A9B3F7D   // change to retune placement
const OUTER_MIN_FRAC    = 0.85         // base stars above this radius count as outer-shell
const FILL_R_MIN        = 0.88         // fill star radius range as fraction of SPIN_R
const FILL_R_MAX        = 1.00
const FILL_JITTER       = Math.sin(4 * Math.PI / 180)  // ~4° of angular jitter

const SPIN_STARS_ALL = (() => {
  const rng = mulberry32(FILL_SEED)

  // Unit directions of outer-shell base stars (these define where silhouette gaps are)
  const outerDirs = SPIN_STARS
    .filter(({ pos0: { x, y, z } }) => Math.sqrt(x*x + y*y + z*z) > OUTER_MIN_FRAC * SPIN_R)
    .map(({ pos0: { x, y, z } }) => { const r = Math.sqrt(x*x + y*y + z*z); return { x: x/r, y: y/r, z: z/r } })

  // 500 seeded-random unit-vector candidates on the sphere surface
  const candidates = Array.from({ length: 500 }, () => {
    const theta = Math.acos(2 * rng() - 1)
    const phi   = 2 * Math.PI * rng()
    return { x: Math.sin(theta) * Math.cos(phi), y: Math.sin(theta) * Math.sin(phi), z: Math.cos(theta) }
  })

  const neighbors = [...outerDirs]  // grows as fill stars are chosen
  const fill = []

  for (let f = 0; f < SPIN_FILL_COUNT; f++) {
    // Pick candidate with the largest minimum angular distance to any neighbour
    let bestIdx = 0, bestMinDist = -1
    for (let c = 0; c < candidates.length; c++) {
      const { x, y, z } = candidates[c]
      let minDist = Infinity
      for (const n of neighbors) {
        const d = 1 - (x*n.x + y*n.y + z*n.z)  // 1−dot ∝ angle, 0=same, 2=opposite
        if (d < minDist) minDist = d
      }
      if (minDist > bestMinDist) { bestMinDist = minDist; bestIdx = c }
    }

    // Small angular jitter on the winner direction, then renormalise
    const base = candidates[bestIdx]
    const jx = base.x + (rng() - 0.5) * 2 * FILL_JITTER
    const jy = base.y + (rng() - 0.5) * 2 * FILL_JITTER
    const jz = base.z + (rng() - 0.5) * 2 * FILL_JITTER
    const jLen = Math.sqrt(jx*jx + jy*jy + jz*jz)
    const dir = { x: jx/jLen, y: jy/jLen, z: jz/jLen }

    // Random outer-shell radius
    const r = SPIN_R * (FILL_R_MIN + rng() * (FILL_R_MAX - FILL_R_MIN))
    const pos = { x: dir.x * r, y: dir.y * r, z: dir.z * r }

    neighbors.push(dir)  // update neighbour set so next pick targets a different gap
    fill.push({ id: SPIN_STAR_COUNT + f, pos0: pos, baseScale: SPIN_BASE_SIZES[(SPIN_STAR_COUNT + f) % 3] })
  }

  return [...SPIN_STARS, ...fill]
})()

const SPIN_STAR_COUNT_ALL = SPIN_STAR_COUNT + SPIN_FILL_COUNT  // 60

// ─── Variant 5: same 60 positions as v4, body shapes instead of star glyphs ──
// AGENT_SHAPES are designed for a 180×220 viewBox (body center at x=90, y=130).
// To render at similar apparent size to the v4 stars (~58-unit glyph), scale
// down by 58/180 ≈ 0.32×: new base sizes are [0.10, 0.16, 0.22].
// shapeIdx assigned deterministically per star so it stays stable while rotating.
const SPIN_BASE_SIZES_V5 = [0.10, 0.16, 0.22]

// Only the shape indices that appear on the V1 template cards (agentic templates).
const CARD_SHAPE_INDICES = [1, 3, 5, 6, 9, 11, 13, 15, 17]
// The colors used for those icons, in the same order as CARD_SHAPE_INDICES.
const CARD_COLORS = ['#BC5257', '#BABABA', '#C7A65D', '#B7C89C', '#95A3F4', '#E96B35', '#B6C0F6', '#82965C', '#F5D5C9']

const SPIN_STARS_V5 = SPIN_STARS_ALL.map(s => ({
  ...s,
  baseScale: SPIN_BASE_SIZES_V5[s.id % 3],
  shapeIdx:  CARD_SHAPE_INDICES[(s.id * 7 + 3) % CARD_SHAPE_INDICES.length],  // scrambled but stable
}))

const SPIN_STARS_V6 = SPIN_STARS_ALL.map(s => ({
  ...s,
  baseScale:   SPIN_BASE_SIZES_V5[s.id % 3],
  shapeIdx:    CARD_SHAPE_INDICES[(s.id * 7 + 3) % CARD_SHAPE_INDICES.length],
  staticColor: CARD_COLORS[(s.id * 13 + 7) % CARD_COLORS.length],  // independent color scramble
}))

// ─── Old variant 5: shell-based star data ────────────────────────────────────
// Fibonacci direction + stratified shells → uniform angular coverage at every
// radius, giving a consistently circular silhouette as the sphere rotates.
// Cube-root radial gave ≤3 stars at the outermost 5% of the sphere — those few
// outer stars defined the silhouette and made it look triangular from some angles.
// Three explicit shells of 25 stars each put 25 well-distributed points at every
// radius, so the silhouette stays round from any angle.
// A phi offset per shell prevents the three shells from being radially aligned.
const SPIN_STAR_COUNT_5 = 75
const SHELL_FRACTIONS   = [0.70, 0.85, 1.00]

const SPIN_STARS_5 = (() => {
  const stars = []
  const perShell = Math.floor(SPIN_STAR_COUNT_5 / SHELL_FRACTIONS.length)  // 25
  for (let s = 0; s < SHELL_FRACTIONS.length; s++) {
    const r          = SPIN_R * SHELL_FRACTIONS[s]
    const count      = s < SHELL_FRACTIONS.length - 1
      ? perShell
      : SPIN_STAR_COUNT_5 - perShell * (SHELL_FRACTIONS.length - 1)
    const phiOffset  = s * 2.4   // rotate each shell's spiral to prevent alignment
    for (let j = 0; j < count; j++) {
      const theta = Math.acos(1 - 2 * (j + 0.5) / count)
      const phi   = 2 * Math.PI * j / ORB_PHI + phiOffset
      stars.push({
        id:        stars.length,
        pos0: {
          x: r * Math.sin(theta) * Math.cos(phi),
          y: r * Math.sin(theta) * Math.sin(phi),
          z: r * Math.cos(theta),
        },
        baseScale: SPIN_BASE_SIZES[stars.length % 3],
      })
    }
  }
  return stars
})()

// ─── Particle render functions ────────────────────────────────────────────────
// Variant 4: 4-pointed star glyph rotated 45°, centered at (STAR_HALF, STAR_HALF)
function renderStarParticle(st) {
  return (
    <path
      key={st.id}
      d={MORPH_CONFIG.star}
      fill={st.fill}
      transform={`translate(${(st.x - STAR_HALF * st.scale).toFixed(2)},${(st.y - STAR_HALF * st.scale).toFixed(2)}) scale(${st.scale.toFixed(3)}) rotate(45,${STAR_HALF},${STAR_HALF})`}
    />
  )
}

// Variant 5: AGENT_SHAPES body paths — native viewBox 0 0 180 220, body center (90, 130)
function renderShapeParticle(st) {
  return (
    <path
      key={st.id}
      d={AGENT_SHAPES[st.shapeIdx ?? 0]}
      fill={st.fill}
      transform={`translate(${(st.x - 90 * st.scale).toFixed(2)},${(st.y - 130 * st.scale).toFixed(2)}) scale(${st.scale.toFixed(3)})`}
    />
  )
}

// ─── Shared sphere renderer (used by both variants 4 and 5) ──────────────────
function SphereCoreField({ spinStars, spinStarCount, renderParticle = renderStarParticle, noTwinkle = false, sphereScale = 1, colorFn = spinStarColor }) {
  const [stars, setStars] = useState(() =>
    spinStars.map(star => {
      const t = (star.pos0.z / SPIN_R + 1) / 2
      return {
        id:       star.id,
        x:        SPHERE_CX + star.pos0.x,
        y:        SPHERE_CY + star.pos0.y,
        scale:    star.baseScale * (0.27 + t * 1.28),
        fill:     spinStarColor(t),
        z:        star.pos0.z,
        shapeIdx: star.shapeIdx,  // undefined for v4 star variant, set for v5 shape variant
      }
    })
  )
  const rafRef     = useRef(null)
  const startTsRef = useRef(null)
  // Per-star twinkle state — mutated in-place each frame, never triggers renders
  // (the RAF setStars call already drives every render).
  const twinkleRef = useRef(null)

  useEffect(() => {
    const tick = (ts) => {
      if (startTsRef.current === null) startTsRef.current = ts

      // Lazy-init twinkle timers with staggered random offsets so stars don't
      // all fire together on mount.
      if (twinkleRef.current === null) {
        twinkleRef.current = spinStars.map(() => ({
          startTs:  null,
          nextAt:   ts + 2000 + Math.random() * 10000,  // 2–12 s initial stagger
          duration: 400 + Math.random() * 300,          // 400–700 ms per twinkle
        }))
      }

      const elapsed  = ts - startTsRef.current
      const angle    = (elapsed / 1000 / SPIN_PERIOD) * 2 * Math.PI
      const twinkles = twinkleRef.current

      // Advance each star's twinkle timer
      for (let i = 0; i < spinStarCount; i++) {
        const tw = twinkles[i]
        if (tw.startTs === null) {
          if (ts >= tw.nextAt) {
            tw.startTs  = ts
            tw.duration = 400 + Math.random() * 300
          }
        } else if (ts - tw.startTs >= tw.duration) {
          tw.startTs = null
          tw.nextAt  = ts + 12000 + Math.random() * 10000  // 12–22 s until next twinkle
        }
      }

      // ─── Step 1: rotated positions + base depth scale/color (no twinkle) ──────
      const raw = spinStars.map((star, i) => {
        const p = rodriguezRotate(star.pos0, SPIN_AXIS, angle)
        const t = (p.z / SPIN_R + 1) / 2  // 0 (back) → 1 (front)
        return {
          id:        star.id,
          idx:       i,
          x:         SPHERE_CX + p.x * sphereScale,
          y:         SPHERE_CY + p.y * sphereScale,
          baseScale: star.baseScale * (0.27 + t * 1.28) * sphereScale,
          baseFill:  colorFn(t, star, elapsed),
          z:         p.z,
          shapeIdx:  star.shapeIdx,
        }
      })

      // ─── Step 2: centroid correction using BASE scales only ──────────────────
      // Twinkle is intentionally excluded — twinkling changes individual star areas
      // frame-to-frame, which would feed back into the correction and make the whole
      // sphere shift whenever a star flashes.
      let wSum = 0, wxSum = 0, wySum = 0
      for (const st of raw) {
        const w = st.baseScale * st.baseScale
        wSum += w; wxSum += w * st.x; wySum += w * st.y
      }
      const dx = SPHERE_CX - wxSum / wSum
      const dy = SPHERE_CY - wySum / wSum

      // ─── Step 3: apply correction, then layer twinkle on top ─────────────────
      const updated = raw.map(st => {
        let scale = st.baseScale
        let fill  = st.baseFill

        // Twinkle: quick ease-out flare in (30%), slower ease-in fade out (70%)
        if (!noTwinkle) {
          const tw = twinkles[st.idx]
          if (tw.startTs !== null) {
            const progress = Math.min(1, (ts - tw.startTs) / tw.duration)
            let twinkle
            if (progress < 0.3) {
              twinkle = 1 - Math.pow(1 - progress / 0.3, 3)   // easeOut rise
            } else {
              const pf = (progress - 0.3) / 0.7
              twinkle = 1 - pf * pf                            // easeIn fall
            }
            scale *= (1 + twinkle * 0.5)
            fill   = blendToWhite(fill, twinkle * 0.85)
          }
        }

        return { id: st.id, x: st.x + dx, y: st.y + dy, scale, fill, z: st.z, shapeIdx: st.shapeIdx }
      })

      // Painter's algorithm: back stars rendered first, front stars on top
      updated.sort((a, b) => a.z - b.z)
      setStars(updated)
      rafRef.current = requestAnimationFrame(tick)
    }

    rafRef.current = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(rafRef.current)
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  return <>{stars.map(st => renderParticle(st))}</>
}

function SphereStarField()  { return <SphereCoreField spinStars={SPIN_STARS_ALL} spinStarCount={SPIN_STAR_COUNT_ALL} /> }
function SphereStarField5() { return <SphereCoreField spinStars={SPIN_STARS_V5} spinStarCount={SPIN_STAR_COUNT_ALL} renderParticle={renderShapeParticle} noTwinkle sphereScale={1.08} /> }
function SphereStarField6() { return <SphereCoreField spinStars={SPIN_STARS_V6} spinStarCount={SPIN_STAR_COUNT_ALL} renderParticle={renderShapeParticle} noTwinkle sphereScale={1.08} colorFn={(_t, star) => star.staticColor} /> }

// V7: same sphere as V2 (SphereStarField5) but each shape's colour cycles through
// CARD_COLORS over time, staggered per star so colours fade through each other.
function v7ColorFn(depth, _star, elapsed) {
  const cycleDuration = CARD_COLORS.length * BLOB_COLOR_CYCLE
  const phase    = elapsed % cycleDuration
  const idx      = Math.floor(phase / BLOB_COLOR_CYCLE) % CARD_COLORS.length
  const nextIdx  = (idx + 1) % CARD_COLORS.length
  const inCycle  = phase - idx * BLOB_COLOR_CYCLE
  const ct       = Math.max(0, (inCycle - BLOB_COLOR_HOLD) / BLOB_COLOR_TWEEN)
  const ctSmooth = ct * ct * (3 - 2 * ct)
  const baseColor = lerpColor(CARD_COLORS[idx], CARD_COLORS[nextIdx], ctSmooth)
  // Darken at back (depth=0), full colour at front (depth=1)
  return lerpColor(darkenHex(baseColor, 0.3), baseColor, depth)
}
function SphereStarFieldV7() { return <SphereCoreField spinStars={SPIN_STARS_V5} spinStarCount={SPIN_STAR_COUNT_ALL} renderParticle={renderShapeParticle} noTwinkle sphereScale={1.08} colorFn={v7ColorFn} /> }

// V8: same sphere as V7 but shapes pop sporadically to the new colour.
// Pop timing uses sqrt(rand) — an ease-in distribution so pops start sparse
// and accelerate until all shapes have switched.
const V8_HOLD     = 5000   // ms each colour is held after all shapes have popped
const V8_SPREAD   = 1800   // ms window over which shapes pop
const V8_FLASH    = 300    // ms brightness flash on pop

function SphereStarFieldV8() {
  const stateRef = useRef(null)

  const colorFn = useCallback((depth, star, elapsed) => {
    // Lazy init
    if (!stateRef.current) {
      stateRef.current = {
        colors:    new Array(SPIN_STAR_COUNT_ALL).fill(CARD_COLORS[0]),
        popStarts: new Array(SPIN_STAR_COUNT_ALL).fill(null),
        colorIdx:  0,
        nextAt:    V8_HOLD,
        popTimes:  null,
        transStart: null,
      }
    }
    const s = stateRef.current

    // Trigger a new colour transition. Checking elapsed >= nextAt (not popTimes===null)
    // means the new popTimes array is written once and never cleared mid-frame — the
    // next transition simply overwrites it, avoiding the race where the first star in
    // a frame clears popTimes and subsequent stars miss their pop.
    if (elapsed >= s.nextAt) {
      s.colorIdx   = (s.colorIdx + 1) % CARD_COLORS.length
      s.transStart = elapsed
      // sqrt(rand): ease-in — sparse early pops, dense late pops
      s.popTimes   = Array.from({ length: SPIN_STAR_COUNT_ALL },
        () => V8_SPREAD * Math.sqrt(Math.random()))
      s.nextAt = elapsed + V8_SPREAD + V8_HOLD
    }

    // Pop this star once its time arrives
    if (s.transStart !== null) {
      const since  = elapsed - s.transStart
      const target = CARD_COLORS[s.colorIdx]
      if (since >= s.popTimes[star.id] && s.colors[star.id] !== target) {
        s.colors[star.id]    = target
        s.popStarts[star.id] = elapsed
      }
    }

    // Pop flash: briefly lighten the shape when it first switches
    let base = s.colors[star.id]
    const ps = s.popStarts[star.id]
    if (ps !== null) {
      const pe = elapsed - ps
      if (pe < V8_FLASH) {
        const flash = (1 - pe / V8_FLASH) ** 2 * 0.75
        base = lightenHex(base, flash)
      } else {
        s.popStarts[star.id] = null
      }
    }

    return lerpColor(darkenHex(base, 0.3), base, depth)
  }, [])

  return <SphereCoreField spinStars={SPIN_STARS_V5} spinStarCount={SPIN_STAR_COUNT_ALL} renderParticle={renderShapeParticle} noTwinkle sphereScale={1.08} colorFn={colorFn} />
}

// ─── Variant 7: living blob body ─────────────────────────────────────────────
// A single solid-filled organic silhouette that continuously morphs its outline.
// 10 control points orbit the body centre; each point's radius oscillates
// independently.  Catmull-Rom → cubic-Bézier gives a smooth, closed curve with
// no sharp corners or visible control-point artefacts.
const BLOB_CX = 90
const BLOB_CY = 130   // matches the standard body centre used by other shapes
const BLOB_R  = 95    // base radius — extends beyond normal body footprint via overflow:visible

// Seeded per-point oscillation configs (deterministic, so they never change).
const BLOB_CONFIGS = Array.from({ length: 10 }, (_, i) => {
  const s1 = Math.sin(i * 127.1 + 311.7)
  const s2 = Math.abs(Math.sin(i * 157.3 + 53.4))
  const s3 = Math.sin(i * 91.7  + 178.2)
  return {
    angle:     (i / 10) * 2 * Math.PI,
    amplitude: 0.09 + 0.06 * (0.5 + 0.5 * s1),   // 9–15 % of BLOB_R
    period:    3000 + 4000 * s2,                    // 3–7 s per oscillation
    phase:     s3 * Math.PI * 2,                    // independent start phase
  }
})

function computeBlobPath(elapsed) {
  const breathe = 1 + 0.025 * Math.sin((elapsed / 6000) * 2 * Math.PI)
  const pts = BLOB_CONFIGS.map(cfg => {
    const osc = cfg.amplitude * Math.sin((elapsed / cfg.period) * 2 * Math.PI + cfg.phase)
    const r = BLOB_R * breathe * (1 + osc)
    return { x: BLOB_CX + r * Math.cos(cfg.angle), y: BLOB_CY + r * Math.sin(cfg.angle) }
  })
  const n = pts.length
  const parts = []
  for (let i = 0; i < n; i++) {
    const p0 = pts[(i - 1 + n) % n]
    const p1 = pts[i]
    const p2 = pts[(i + 1) % n]
    const p3 = pts[(i + 2) % n]
    const cp1x = p1.x + (p2.x - p0.x) / 6
    const cp1y = p1.y + (p2.y - p0.y) / 6
    const cp2x = p2.x - (p3.x - p1.x) / 6
    const cp2y = p2.y - (p3.y - p1.y) / 6
    if (i === 0) parts.push(`M${p1.x.toFixed(1)},${p1.y.toFixed(1)}`)
    parts.push(`C${cp1x.toFixed(1)},${cp1y.toFixed(1)} ${cp2x.toFixed(1)},${cp2y.toFixed(1)} ${p2.x.toFixed(1)},${p2.y.toFixed(1)}`)
  }
  parts.push('Z')
  return parts.join(' ')
}

const BLOB_COLOR_HOLD  = 3000
const BLOB_COLOR_TWEEN = 2000
const BLOB_COLOR_CYCLE = BLOB_COLOR_HOLD + BLOB_COLOR_TWEEN

function lerpColor(hex1, hex2, t) {
  const r1 = parseInt(hex1.slice(1, 3), 16), g1 = parseInt(hex1.slice(3, 5), 16), b1 = parseInt(hex1.slice(5, 7), 16)
  const r2 = parseInt(hex2.slice(1, 3), 16), g2 = parseInt(hex2.slice(3, 5), 16), b2 = parseInt(hex2.slice(5, 7), 16)
  const h = n => Math.round(n).toString(16).padStart(2, '0')
  return `#${h(r1 + (r2 - r1) * t)}${h(g1 + (g2 - g1) * t)}${h(b1 + (b2 - b1) * t)}`
}

function BlobBody({ color, colors }) {
  const colorList = colors ?? [color]
  const [state, setState] = useState(() => ({ d: computeBlobPath(0), fill: colorList[0] }))
  const rafRef   = useRef(null)
  const startRef = useRef(null)

  useEffect(() => {
    const tick = (ts) => {
      if (startRef.current === null) startRef.current = ts
      const elapsed = ts - startRef.current
      const d = computeBlobPath(elapsed)
      let fill = colorList[0]
      if (colorList.length > 1) {
        const phase      = elapsed % (colorList.length * BLOB_COLOR_CYCLE)
        const idx        = Math.floor(phase / BLOB_COLOR_CYCLE) % colorList.length
        const nextIdx    = (idx + 1) % colorList.length
        const inCycle    = phase - idx * BLOB_COLOR_CYCLE
        const t          = Math.max(0, (inCycle - BLOB_COLOR_HOLD) / BLOB_COLOR_TWEEN)
        const tSmooth    = t * t * (3 - 2 * t)
        fill = lerpColor(colorList[idx], colorList[nextIdx], tSmooth)
      }
      setState({ d, fill })
      rafRef.current = requestAnimationFrame(tick)
    }
    rafRef.current = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(rafRef.current)
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  return <path d={state.d} fill={state.fill} />
}

// Star body: MORPH_CONFIG.star centred at (90,130), rotated so spikes point straight up/down/left/right
function StarBody({ color }) {
  return <path d={MORPH_CONFIG.star} fill={color} transform="translate(90,130) rotate(-30) scale(4.0824) translate(-29,-29)" />
}

// V9: morphs between AGENT_SHAPES paths (skipping index 0 hexagon) while cycling CARD_COLORS
const V9_SHAPES          = AGENT_SHAPES.slice(1)
const V9_MORPH_DURATION  = 743   // fast morph, easeOutBack overshoots path coords
const V9_BOUNCE_DURATION = 1171  // spring squash-stretch after landing
const V9_HOLD_DURATION   = 2571  // hold at target before next morph

// Shape type groups (indices into V9_SHAPES). Consecutive shapes must be from different groups.
const V9_GROUPS = [
  [0],             // circle
  [1, 2, 3, 4],   // D-shapes (semicircle + flat edge)
  [5],             // rounded square
  [6, 7, 8, 9],   // single-corner arc
  [10, 11],        // diagonal corners
  [12, 13, 14, 15], // stadiums (pill)
  [16, 17, 18, 19], // sweeps
]
const V9_SHAPE_GROUP = V9_SHAPES.map((_, i) => V9_GROUPS.findIndex(g => g.includes(i)))

function v9NextIdx(currentIdx, prevGroupIdx = -1) {
  const currentGroup = V9_SHAPE_GROUP[currentIdx]
  let candidates = V9_SHAPES.map((_, i) => i).filter(i => {
    const g = V9_SHAPE_GROUP[i]
    return g !== currentGroup && g !== prevGroupIdx
  })
  // fallback: if excluding prevGroup leaves nothing, just exclude currentGroup
  if (candidates.length === 0) candidates = V9_SHAPES.map((_, i) => i).filter(i => V9_SHAPE_GROUP[i] !== currentGroup)
  return candidates[Math.floor(Math.random() * candidates.length)]
}

function v9NextColorIdx(currentColorIdx) {
  const candidates = CARD_COLORS.map((_, i) => i).filter(i => i !== currentColorIdx)
  return candidates[Math.floor(Math.random() * candidates.length)]
}

function ShapeMorphBody() {
  const rafRef   = useRef(null)
  const startRef = useRef(null)
  const stateRef = useRef(null)
  if (!stateRef.current) {
    const fromIdx      = Math.floor(Math.random() * V9_SHAPES.length)
    const fromColorIdx = Math.floor(Math.random() * CARD_COLORS.length)
    stateRef.current = {
      phase: 'hold', phaseStart: null,
      fromIdx, toIdx: v9NextIdx(fromIdx), prevGroupIdx: -1,
      fromColorIdx, toColorIdx: v9NextColorIdx(fromColorIdx),
      interpolator: null, bounceStart: null,
    }
  }
  const [d, setD]         = useState(() => V9_SHAPES[stateRef.current.fromIdx])
  const [fill, setFill]   = useState(() => CARD_COLORS[stateRef.current.fromColorIdx])
  const [scaleX, setSX]   = useState(1)
  const [scaleY, setSY]   = useState(1)

  useEffect(() => {
    const tick = (ts) => {
      if (startRef.current === null) {
        startRef.current = ts
        stateRef.current.phaseStart = ts
      }
      const s = stateRef.current
      const elapsed = ts - s.phaseStart

      if (s.phase === 'hold') {
        if (elapsed >= V9_HOLD_DURATION) {
          s.phase = 'morph'
          s.phaseStart   = ts
          s.toIdx        = v9NextIdx(s.fromIdx, s.prevGroupIdx)
          s.toColorIdx   = v9NextColorIdx(s.fromColorIdx)
          s.interpolator = flubberInterpolate(V9_SHAPES[s.fromIdx], V9_SHAPES[s.toIdx], { maxSegmentLength: 4 })
        }

      } else if (s.phase === 'morph') {
        const mt = Math.min(1, elapsed / V9_MORPH_DURATION)
        const c1 = 2.2, c2 = c1 * 1.525
        const ease = mt < 0.5
          ? (Math.pow(2 * mt, 2) * ((c2 + 1) * 2 * mt - c2)) / 2
          : (Math.pow(2 * mt - 2, 2) * ((c2 + 1) * (2 * mt - 2) + c2) + 2) / 2
        setD(s.interpolator(Math.max(0, ease)))
        setFill(lerpColor(CARD_COLORS[s.fromColorIdx], CARD_COLORS[s.toColorIdx], Math.min(1, Math.max(0, ease))))
        if (s.bounceStart === null && elapsed >= V9_MORPH_DURATION - 400) {
          s.bounceStart = ts
        }
        if (s.bounceStart !== null) {
          const bt   = (ts - s.bounceStart) / V9_BOUNCE_DURATION
          const zeta = 0.30, omega = 9
          const wd   = omega * Math.sqrt(1 - zeta * zeta)
          const osc  = Math.exp(-zeta * omega * bt) * Math.sin(wd * bt)
          setSX(1 + 0.22 * osc)
          setSY(1 - 0.14 * osc)
        }
        if (mt >= 1) {
          setD(V9_SHAPES[s.toIdx])
          setFill(CARD_COLORS[s.toColorIdx])
          s.phase       = 'bounce'
          s.phaseStart  = ts
        }

      } else if (s.phase === 'bounce') {
        const bt   = (ts - s.bounceStart) / V9_BOUNCE_DURATION
        const zeta = 0.30, omega = 9
        const wd   = omega * Math.sqrt(1 - zeta * zeta)
        const osc  = Math.exp(-zeta * omega * bt) * Math.sin(wd * bt)
        setSX(1 + 0.22 * osc)
        setSY(1 - 0.14 * osc)
        if (bt >= 1) {
          setSX(1); setSY(1)
          s.prevGroupIdx = V9_SHAPE_GROUP[s.fromIdx]
          s.fromIdx      = s.toIdx
          s.fromColorIdx = s.toColorIdx
          s.interpolator = null
          s.bounceStart  = null
          s.phase        = 'hold'
          s.phaseStart   = ts
        }
      }

      rafRef.current = requestAnimationFrame(tick)
    }
    rafRef.current = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(rafRef.current)
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  // Scale around the body's visual centre (90, 130 in the 180×220 viewBox)
  return (
    <g transform={`translate(90,130) scale(${scaleX},${scaleY}) translate(-90,-130)`}>
      <path d={d} fill={fill} />
    </g>
  )
}


const V10_MORPH_DURATION = 1400
const V10_HOLD_DURATION  = 2200
const V11_MORPH_DURATION = 1800
const V12_MORPH_DURATION = 3200

function ShapeMorphBodyV10() {
  const rafRef   = useRef(null)
  const startRef = useRef(null)
  const stateRef = useRef(null)
  if (!stateRef.current) {
    const fromIdx      = Math.floor(Math.random() * V9_SHAPES.length)
    const fromColorIdx = Math.floor(Math.random() * CARD_COLORS.length)
    stateRef.current = {
      phase: 'hold', phaseStart: null,
      fromIdx, toIdx: v9NextIdx(fromIdx), prevGroupIdx: -1,
      fromColorIdx, toColorIdx: v9NextColorIdx(fromColorIdx),
      interpolator: null,
    }
  }
  const [d, setD]       = useState(() => V9_SHAPES[stateRef.current.fromIdx])
  const [fill, setFill] = useState(() => CARD_COLORS[stateRef.current.fromColorIdx])

  useEffect(() => {
    const tick = (ts) => {
      if (startRef.current === null) {
        startRef.current = ts
        stateRef.current.phaseStart = ts
      }
      const s       = stateRef.current
      const elapsed = ts - s.phaseStart

      if (s.phase === 'hold') {
        if (elapsed >= V10_HOLD_DURATION) {
          s.phase        = 'morph'
          s.phaseStart   = ts
          s.toIdx        = v9NextIdx(s.fromIdx, s.prevGroupIdx)
          s.toColorIdx   = v9NextColorIdx(s.fromColorIdx)
          s.interpolator = flubberInterpolate(V9_SHAPES[s.fromIdx], V9_SHAPES[s.toIdx], { maxSegmentLength: 4 })
        }
      } else if (s.phase === 'morph') {
        const mt   = Math.min(1, elapsed / V10_MORPH_DURATION)
        const ease = mt < 0.5 ? 2 * mt * mt : 1 - Math.pow(-2 * mt + 2, 2) / 2
        setD(s.interpolator(ease))
        setFill(lerpColor(CARD_COLORS[s.fromColorIdx], CARD_COLORS[s.toColorIdx], ease))
        if (mt >= 1) {
          setD(V9_SHAPES[s.toIdx])
          setFill(CARD_COLORS[s.toColorIdx])
          s.prevGroupIdx = V9_SHAPE_GROUP[s.fromIdx]
          s.fromIdx      = s.toIdx
          s.fromColorIdx = s.toColorIdx
          s.interpolator = null
          s.phase        = 'hold'
          s.phaseStart   = ts
        }
      }

      rafRef.current = requestAnimationFrame(tick)
    }
    rafRef.current = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(rafRef.current)
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  return <path d={d} fill={fill} />
}

function ShapeMorphBodyV11() {
  const rafRef   = useRef(null)
  const startRef = useRef(null)
  const stateRef = useRef(null)
  if (!stateRef.current) {
    const fromIdx      = Math.floor(Math.random() * V9_SHAPES.length)
    const fromColorIdx = Math.floor(Math.random() * CARD_COLORS.length)
    stateRef.current = {
      morphStart: null,
      fromIdx, toIdx: v9NextIdx(fromIdx), prevGroupIdx: -1,
      fromColorIdx, toColorIdx: v9NextColorIdx(fromColorIdx),
      interpolator: null,
    }
  }
  const [d, setD]       = useState(() => V9_SHAPES[stateRef.current.fromIdx])
  const [fill, setFill] = useState(() => CARD_COLORS[stateRef.current.fromColorIdx])

  useEffect(() => {
    const tick = (ts) => {
      if (startRef.current === null) {
        startRef.current = ts
        stateRef.current.morphStart = ts
      }
      const s  = stateRef.current
      const mt = Math.min(1, (ts - s.morphStart) / V11_MORPH_DURATION)

      if (!s.interpolator) {
        s.interpolator = flubberInterpolate(V9_SHAPES[s.fromIdx], V9_SHAPES[s.toIdx], { maxSegmentLength: 4 })
      }

      const ease = mt < 0.5 ? 2 * mt * mt : 1 - Math.pow(-2 * mt + 2, 2) / 2
      setD(s.interpolator(ease))
      setFill(lerpColor(CARD_COLORS[s.fromColorIdx], CARD_COLORS[s.toColorIdx], ease))

      if (mt >= 1) {
        setD(V9_SHAPES[s.toIdx])
        setFill(CARD_COLORS[s.toColorIdx])
        s.prevGroupIdx = V9_SHAPE_GROUP[s.fromIdx]
        s.fromIdx      = s.toIdx
        s.fromColorIdx = s.toColorIdx
        s.toIdx        = v9NextIdx(s.fromIdx, s.prevGroupIdx)
        s.toColorIdx   = v9NextColorIdx(s.fromColorIdx)
        s.interpolator = null
        s.morphStart   = ts
      }

      rafRef.current = requestAnimationFrame(tick)
    }
    rafRef.current = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(rafRef.current)
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  return <path d={d} fill={fill} />
}

function ShapeMorphBodyV12() {
  const rafRef   = useRef(null)
  const startRef = useRef(null)
  const stateRef = useRef(null)
  if (!stateRef.current) {
    const fromIdx      = Math.floor(Math.random() * V9_SHAPES.length)
    const fromColorIdx = Math.floor(Math.random() * CARD_COLORS.length)
    stateRef.current = {
      morphStart: null,
      fromIdx, toIdx: v9NextIdx(fromIdx), prevGroupIdx: -1,
      fromColorIdx, toColorIdx: v9NextColorIdx(fromColorIdx),
      interpolator: null,
    }
  }
  const [d, setD]       = useState(() => V9_SHAPES[stateRef.current.fromIdx])
  const [fill, setFill] = useState(() => CARD_COLORS[stateRef.current.fromColorIdx])

  useEffect(() => {
    const tick = (ts) => {
      if (startRef.current === null) {
        startRef.current = ts
        stateRef.current.morphStart = ts
      }
      const s  = stateRef.current
      const mt = Math.min(1, (ts - s.morphStart) / V12_MORPH_DURATION)

      if (!s.interpolator) {
        s.interpolator = flubberInterpolate(V9_SHAPES[s.fromIdx], V9_SHAPES[s.toIdx], { maxSegmentLength: 4 })
      }

      const ease = mt < 0.5 ? 2 * mt * mt : 1 - Math.pow(-2 * mt + 2, 2) / 2
      setD(s.interpolator(ease))
      setFill(lerpColor(CARD_COLORS[s.fromColorIdx], CARD_COLORS[s.toColorIdx], ease))

      if (mt >= 1) {
        setD(V9_SHAPES[s.toIdx])
        setFill(CARD_COLORS[s.toColorIdx])
        s.prevGroupIdx = V9_SHAPE_GROUP[s.fromIdx]
        s.fromIdx      = s.toIdx
        s.fromColorIdx = s.toColorIdx
        s.toIdx        = v9NextIdx(s.fromIdx, s.prevGroupIdx)
        s.toColorIdx   = v9NextColorIdx(s.fromColorIdx)
        s.interpolator = null
        s.morphStart   = ts
      }

      rafRef.current = requestAnimationFrame(tick)
    }
    rafRef.current = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(rafRef.current)
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  return <path d={d} fill={fill} />
}


function lightenHex(hex, amount) {
  const r = parseInt(hex.slice(1, 3), 16)
  const g = parseInt(hex.slice(3, 5), 16)
  const b = parseInt(hex.slice(5, 7), 16)
  const h = n => Math.round(n + (255 - n) * amount).toString(16).padStart(2, '0')
  return `#${h(r)}${h(g)}${h(b)}`
}

function darkenHex(hex, factor = 0.78) {
  const r = parseInt(hex.slice(1, 3), 16)
  const g = parseInt(hex.slice(3, 5), 16)
  const b = parseInt(hex.slice(5, 7), 16)
  const ch = n => Math.round(Math.max(0, n * factor)).toString(16).padStart(2, '0')
  return `#${ch(r)}${ch(g)}${ch(b)}`
}

function pastelHex(hex) {
  const r = parseInt(hex.slice(1, 3), 16)
  const g = parseInt(hex.slice(3, 5), 16)
  const b = parseInt(hex.slice(5, 7), 16)
  const mix = n => Math.round(n + (255 - n) * 0.55)
  const h = n => mix(n).toString(16).padStart(2, '0')
  return `#${h(r)}${h(g)}${h(b)}`
}

function MorphGuy({ isAgentic, color = '#EB5630', shapeIndex = 0, calloutActive = false, starCluster = false, sphereCluster = false, sphere2Cluster = false, sphere3Cluster = false, blobCluster = false, hexCluster = false, heroCluster = false, v7Cluster = false, v8Cluster = false, v9Cluster = false, v10Cluster = false, v11Cluster = false, v12Cluster = false, jumpTrigger = 0 }) {
  const containerRef = useRef(null)
  const [bodyScope, animate] = useAnimate()
  const [starScope, animateStar] = useAnimate()
  const spinningRef = useRef(false)

  // MotionValues for the easter egg foreshortening effect.
  // Connected directly to motion.g style props — bypasses the SVG/CSS coordinate
  // ambiguity of useAnimate on SVG elements, and animated via module-level fmAnimate.
  const shadowX = useMotionValue(0)
  const shadowScaleX = useMotionValue(1)
  const eyesX = useMotionValue(0)
  const eyesScaleX = useMotionValue(1)

  const { shadowOffset, pupilOffset, blinkScale, inputActiveRef, isIdleRef, jump } = useBodyTracking({ containerRef, bodyScope, animate, calloutActive })
  useStarAnimation(animateStar, starScope, inputActiveRef, isIdleRef)

  // Hexagon body starts at y=54 vs ~y=40 for other shapes — nudge face down.
  const faceOffset = shapeIndex === 0 ? 12 : 0

  // MotionValues for pill gesture — driven by the loop below
  const pillX = useMotionValue(0)
  const pillY = useMotionValue(0)

  useEffect(() => {
    const spring       = { type: 'spring', stiffness: 180, damping: 10 }
    const springBounce = { type: 'spring', stiffness: 180, damping: 12 }

    // DOWN is the default/resting position while the popout is visible.
    // Pumps wind up by briefly lifting toward ZERO, then snapping back DOWN.
    const DOWN = { x: -10, y: 16 } // rest + pump target
    const MID  = { x: -5,  y: 8  } // partial retract between double pumps
    const ZERO = { x: 0,   y: 0  } // global neutral (popout hidden)

    const move = (pos, opts) => Promise.all([fmAnimate(pillX, pos.x, opts), fmAnimate(pillY, pos.y, opts)])

    if (!calloutActive) {
      move(ZERO, spring)
      return
    }

    // Start at DOWN the moment the popout appears (pills scale in already pointing down)
    pillX.set(DOWN.x)
    pillY.set(DOWN.y)

    let stopped = false
    let resolveTimeout = null
    let timeoutId = null
    const wait = (ms) => new Promise(r => { resolveTimeout = r; timeoutId = setTimeout(r, ms) })

    const singlePump = async () => {
      await move(ZERO, spring)   // wind-up: lift to neutral
      await move(DOWN, spring)   // pump down
    }

    const doublePump = async () => {
      await move(ZERO, spring)       // wind-up: lift to neutral
      await move(DOWN, spring)       // first pump down
      await move(MID, springBounce)  // partial lift (keeps double connected)
      await new Promise(r => setTimeout(r, 150 + Math.random() * 40))
      await move(DOWN, spring)       // second pump down
    }

    const loop = async () => {
      while (!stopped) {
        await wait(1500 + Math.random() * 2000)
        if (stopped) break
        if (Math.random() < 0.7) {
          await doublePump()
        } else {
          await singlePump()
        }
      }
    }

    loop()

    return () => {
      stopped = true
      clearTimeout(timeoutId)
      if (resolveTimeout) resolveTimeout()
    }
  }, [calloutActive]) // eslint-disable-line react-hooks/exhaustive-deps

  const mountedRef = useRef(false)
  useEffect(() => {
    if (!mountedRef.current) { mountedRef.current = true; return }
    jump()
  }, [jumpTrigger]) // eslint-disable-line react-hooks/exhaustive-deps

  const handleClick = useCallback(async () => {
    if (spinningRef.current) return
    spinningRef.current = true

    const H = 0.3    // seconds per half-turn
    const S_TRAVEL = 110
    const E_TRAVEL = 135

    // Departure: ease-in out to the right
    await Promise.all([
      fmAnimate(shadowX,     [0, S_TRAVEL], { duration: H, ease: 'easeIn' }),
      fmAnimate(shadowScaleX,[1, 0],        { duration: H, ease: 'easeIn' }),
      fmAnimate(eyesX,       [0, E_TRAVEL], { duration: H, ease: 'easeIn' }),
      fmAnimate(eyesScaleX,  [1, 0],        { duration: H, ease: 'easeIn' }),
    ])
    shadowX.set(-S_TRAVEL)
    eyesX.set(-E_TRAVEL)

    // Arrival: ease-out in from the left. Start the settle wobble 0.2s before it
    // finishes so the body begins finding balance while the elements are still sliding in.
    const arrivalDone = Promise.all([
      fmAnimate(shadowX,     [-S_TRAVEL, 0], { duration: H, ease: 'easeOut' }),
      fmAnimate(shadowScaleX,[0, 1],         { duration: H, ease: 'easeOut' }),
      fmAnimate(eyesX,       [-E_TRAVEL, 0], { duration: H, ease: 'easeOut' }),
      fmAnimate(eyesScaleX,  [0, 1],         { duration: H, ease: 'easeOut' }),
    ])

    // Wait until 0.2s before arrival ends, then start the settle
    await new Promise(r => setTimeout(r, (H - 0.2) * 1000))

    const wobbleDone = (async () => {
      await animate(bodyScope.current, { x: 6,  scaleX: 1.04 }, { duration: 0.14, ease: [0.2, 0, 0.4, 1] })
      await animate(bodyScope.current, { x: -3, scaleX: 0.97 }, { duration: 0.16, ease: [0.4, 0, 0.6, 1] })
      await animate(bodyScope.current, { x: 0,  scaleX: 1    }, { duration: 0.13, ease: [0.4, 0, 1,   1] })
    })()

    // Shadow: same wobble but 30ms looser — overshoots body position then returns
    const shadowWobble = (async () => {
      await new Promise(r => setTimeout(r, 30))
      await fmAnimate(shadowX, [0, 5, -2.5, 0], { duration: 0.30, times: [0, 0.35, 0.65, 1], ease: 'easeInOut' })
    })()

    // Eyes: even looser, 60ms behind — flies further past center before settling
    const eyesWobble = (async () => {
      await new Promise(r => setTimeout(r, 60))
      await fmAnimate(eyesX, [0, 7, -3.5, 0], { duration: 0.34, times: [0, 0.35, 0.65, 1], ease: 'easeInOut' })
    })()

    await Promise.all([arrivalDone, wobbleDone, shadowWobble, eyesWobble])

    spinningRef.current = false
  }, [animate, shadowX, shadowScaleX, eyesX, eyesScaleX, bodyScope])

  const sx = shadowOffset.x.toFixed(2), sy = shadowOffset.y.toFixed(2)
  const px = pupilOffset.x.toFixed(2), py = pupilOffset.y.toFixed(2)

  const { width: morphWidth, height, shadow, eyeCy, eyeL, eyeR, eyeRx, star, starTransform } = MORPH_CONFIG
  const bodyPath = AGENT_SHAPES[shapeIndex] ?? AGENT_SHAPES[0]
  const shadowFill = starCluster ? darkenHex(CIRCLE_BODY_BLUE) : sphere2Cluster ? '#FFFFFF' : sphere3Cluster ? '#FFFFFF' : sphereCluster ? '#90C4FF' : blobCluster ? 'rgba(0,0,0,0.5)' : v7Cluster ? '#FFFFFF' : v8Cluster ? '#FFFFFF' : v9Cluster ? 'rgba(0,0,0,0.2)' : v10Cluster ? 'rgba(0,0,0,0.2)' : v11Cluster ? 'rgba(0,0,0,0.2)' : v12Cluster ? 'rgba(0,0,0,0.2)' : darkenHex(color)
  const starFill = (sphereCluster || sphere2Cluster || v9Cluster || v10Cluster || v11Cluster || v12Cluster) ? '#000000'
    : (sphere3Cluster || starCluster || blobCluster || hexCluster) ? '#4A61ED'
    : isAgentic ? pastelHex(color) : '#F19D9D'

  return (
    <div
      ref={containerRef}
      style={{ width: morphWidth, height, overflow: 'visible', cursor: 'pointer' }}
      onClick={handleClick}
    >
      <div ref={bodyScope} style={{ transformOrigin: 'bottom center', width: '100%', height: '100%' }}>
        <motion.svg width={morphWidth} animate={{ height }} transition={MORPH_TRANSITION} viewBox="0 0 180 220" preserveAspectRatio="none" fill="none" style={{ overflow: 'visible' }}>
          {/* Body */}
          {starCluster ? (
            <LogoBodyShape color={CIRCLE_BODY_BLUE} />
          ) : v7Cluster ? (
            <SphereStarFieldV7 />
          ) : v8Cluster ? (
            <SphereStarFieldV8 />
          ) : heroCluster ? (
            <StarBody color={color} />
          ) : v12Cluster ? (
            <ShapeMorphBodyV12 />
          ) : v11Cluster ? (
            <ShapeMorphBodyV11 />
          ) : v10Cluster ? (
            <ShapeMorphBodyV10 />
          ) : v9Cluster ? (
            <ShapeMorphBody />
          ) : blobCluster ? (
            <BlobBody colors={CARD_COLORS} />
          ) : sphere3Cluster ? (
            <SphereStarField6 />
          ) : sphere2Cluster ? (
            <SphereStarField5 />
          ) : sphereCluster ? (
            <SphereStarField />
          ) : (
            <AnimatePresence mode="wait">
              <motion.g
                key={shapeIndex}
                style={{ transformBox: 'fill-box', transformOrigin: 'center' }}
                initial={{ scale: 0.55, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.65, opacity: 0, transition: { type: 'spring', stiffness: 480, damping: 30 } }}
                transition={{ type: 'spring', stiffness: 300, damping: 13, mass: 0.7 }}
              >
                <motion.path
                  animate={{ fill: color }}
                  transition={MORPH_TRANSITION}
                  d={bodyPath}
                />
              </motion.g>
            </AnimatePresence>
          )}
          {/* Shadow — motion.g scales/translates from body center */}
          <g transform={`translate(${sx}, ${sy})`}>
            <motion.g style={{ x: shadowX, scaleX: shadowScaleX, transformBox: 'view-box', transformOrigin: '50% 50%' }}>
              <motion.rect
                x={shadow.x} y={shadow.y + faceOffset}
                width={shadow.width} height={shadow.height}
                rx={shadow.rx}
                animate={{ fill: shadowFill }}
                transition={MORPH_TRANSITION}
              />
            </motion.g>
          </g>
          {/* Pupils */}
          <g transform={`translate(${px}, ${py})`}>
            <motion.g style={{ x: eyesX, scaleX: eyesScaleX, transformBox: 'fill-box', transformOrigin: 'center' }}>
              <g style={blinkStyle(blinkScale)}>
                <motion.ellipse
                  animate={{ cx: eyeL, cy: eyeCy + faceOffset, rx: eyeRx, ry: eyeRx }}
                  transition={MORPH_TRANSITION}
                  fill="black"
                />
                <motion.ellipse
                  animate={{ cx: eyeR, cy: eyeCy + faceOffset, rx: eyeRx, ry: eyeRx }}
                  transition={MORPH_TRANSITION}
                  fill="black"
                />
              </g>
            </motion.g>
          </g>
          {/* Callout gesture pills — spring toward popout in sync */}
          <AnimatePresence>
            {calloutActive && (
              <g key="callout-pills">
                {/* Left arm — just below shadow, spread left */}
                <motion.rect
                  x={14} y={136 + faceOffset}
                  width={43} height={26} rx={13}
                  fill={shadowFill}
                  style={{ transformBox: 'fill-box', transformOrigin: 'center center', x: pillX, y: pillY }}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0, transition: { duration: 0.12 } }}
                  transition={{ opacity: { duration: 0.18 } }}
                />
                {/* Right arm — just below shadow, spread right */}
                <motion.rect
                  x={123} y={136 + faceOffset}
                  width={43} height={26} rx={13}
                  fill={shadowFill}
                  style={{ transformBox: 'fill-box', transformOrigin: 'center center', x: pillX, y: pillY }}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0, transition: { duration: 0.12 } }}
                  transition={{ opacity: { duration: 0.18, delay: 0.04 } }}
                />
              </g>
            )}
          </AnimatePresence>

          {/* Sparkle star */}
          <g transform={sphereCluster ? `${starTransform} rotate(-45, 29, 29)` : starTransform}>
            <motion.g ref={starScope} initial={{ scale: 0, opacity: 0 }} style={{ transformBox: 'fill-box', transformOrigin: 'center' }}>
              <motion.path
                animate={{ d: star, fill: starFill }}
                transition={MORPH_TRANSITION}
              />
            </motion.g>
          </g>
        </motion.svg>
      </div>
    </div>
  )
}

export function HeroContentGrid({ selectedTemplateId, onTemplateClick, onCardClick, children, selectedOption }) {
  const gridRef = useRef(null)
  const { stage } = useDocument()
  const isProfileMode = stage === STAGES.PROFILE
  const calloutActive = useCallout()?.calloutActive ?? false
  const isAgenticMode = isProfileMode && selectedOption && selectedOption !== 'ai-create'

  const selectedTemplate = agenticTemplates.find(t => t.id === selectedOption)
  const registry = useSlotRegistry()
  const isHexagonView = registry?.currentView === 'Hexagon'
  const isHeroView    = registry?.currentView === 'Hero'
  const isCircleView  = registry?.currentView === 'Circle'
  const isSphereView  = registry?.currentView === 'Sphere'
  const isSphere2View = registry?.currentView === 'Sphere2'
  const isSphere3View = registry?.currentView === 'Sphere3'
  const isBlobView    = registry?.currentView === 'Blob'
  const isV7View      = registry?.currentView === 'V7'
  const isV8View      = registry?.currentView === 'V8'
  const isV9View      = registry?.currentView === 'V9'
  const isV10View     = registry?.currentView === 'V10'
  const isV11View     = registry?.currentView === 'V11'
  const isV12View     = registry?.currentView === 'V12'

  const hexAppearance = (isHexagonView || isHeroView) && isAgenticMode
    ? getTemplateAppearance(templates.find(t => t.id === selectedOption))
    : null

  const selectedColor = (isHexagonView || isHeroView)
    ? (hexAppearance?.color ?? '#95A3F4')
    : (isAgenticMode ? (selectedTemplate?.color ?? '#F0922C') : isBlobView ? '#95A3F4' : isSphere3View ? '#D94032' : '#EB5630')
  const selectedShapeIndex = (isHexagonView || isHeroView)
    ? (hexAppearance?.shapeIndex ?? 1)
    : (isAgenticMode ? (selectedTemplate?.shape ?? 0) : (isCircleView || isSphereView || isSphere2View || isBlobView || isV9View || isV10View || isV11View || isV12View ? 1 : 0))

  const showV7Cluster      = isV7View      && !isAgenticMode
  const showV8Cluster      = isV8View      && !isAgenticMode
  const showV9Cluster      = isV9View      && !isAgenticMode
  const showV10Cluster     = isV10View     && !isAgenticMode
  const showV11Cluster     = isV11View     && !isAgenticMode
  const showV12Cluster     = isV12View     && !isAgenticMode
  const showStarCluster    = isCircleView  && !isAgenticMode
  const showSphereCluster  = isSphereView  && !isAgenticMode
  const showSphere2Cluster = isSphere2View && !isAgenticMode
  const showSphere3Cluster = false
  const showBlobCluster    = isBlobView    && !isAgenticMode
  const showHeroCluster    = isHeroView    && !isAgenticMode

  // Intro animation state
  const [introKey, setIntroKey] = useState(0)
  const [introPhase, setIntroPhase] = useState('reveal') // 'reveal' | 'done'

  // Re-trigger the intro animation each time profile mode is entered
  useEffect(() => {
    if (isProfileMode) setIntroKey(k => k + 1)
  }, [isProfileMode])

  useEffect(() => {
    setIntroPhase('reveal')
    const id = setTimeout(() => setIntroPhase('done'), 600)
    return () => clearTimeout(id)
  }, [introKey])

  const sectionRef = useRef(null)
  const [sectionBottomPadding, setSectionBottomPadding] = useState(0)

  useEffect(() => {
    const el = sectionRef.current
    if (!el) return
    const update = () => {
      const sectionH = el.scrollHeight
      const vh = window.innerHeight
      setSectionBottomPadding(Math.max(0, Math.floor((vh - sectionH) / 2)))
    }
    update()
    const observer = new ResizeObserver(update)
    observer.observe(el)
    window.addEventListener('resize', update)
    return () => { observer.disconnect(); window.removeEventListener('resize', update) }
  }, [])

  // Increment jumpTrigger every time selectedOption changes (after mount) so
  // MorphGuy jumps on every new selection — dialog or suggestion chip.
  const [jumpTrigger, setJumpTrigger] = useState(0)
  const prevOptionRef = useRef(selectedOption)
  useEffect(() => {
    if (prevOptionRef.current !== selectedOption) {
      prevOptionRef.current = selectedOption
      setJumpTrigger(t => t + 1)
    }
  }, [selectedOption])

  return (
    <div data-component="HeroContentGrid" style={{ display: 'flex', flexDirection: 'column' }}>
      {/* Hero area - top 2/3 of viewport, content vertically centered */}
      <div style={{ height: 'calc(100vh - 130px)', display: 'flex', flexDirection: 'column', justifyContent: 'center', flexShrink: 0 }}>
        {/* Hero - Animated intro */}
        <div>
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', padding: '0 80px' }}>
          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5, ease }}
            style={{ marginBottom: 8 }}
          >
            {isProfileMode ? (
              <MorphGuy isAgentic={isAgenticMode} color={selectedColor} shapeIndex={selectedShapeIndex} calloutActive={calloutActive} starCluster={showStarCluster} sphereCluster={showSphereCluster} sphere2Cluster={showSphere2Cluster} sphere3Cluster={showSphere3Cluster} blobCluster={showBlobCluster} hexCluster={isHexagonView && !isAgenticMode} heroCluster={showHeroCluster} v7Cluster={showV7Cluster} v8Cluster={showV8Cluster} v9Cluster={showV9Cluster} v10Cluster={showV10Cluster} v11Cluster={showV11Cluster} v12Cluster={showV12Cluster} jumpTrigger={jumpTrigger} />
            ) : <LogoIcon />}
          </motion.div>

          {/* Headline area - fixed height so logo doesn't move */}
          <div style={{ position: 'relative', display: 'flex', justifyContent: 'center', alignItems: 'center', height: 48, overflow: 'visible' }}>
            <AnimatePresence mode="wait">
              {(introPhase === 'reveal' || introPhase === 'done') && (
                <motion.h1
                  key={selectedTemplate?.name ?? 'PowerPoint'}
                  className="font-heading font-bold"
                  initial={{ scale: 0.55, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  exit={{ scale: 0.65, opacity: 0, transition: { type: 'spring', stiffness: 480, damping: 30 } }}
                  transition={{
                    type: 'spring',
                    stiffness: 300,
                    damping: 13,
                    mass: 0.7,
                  }}
                  style={{
                    fontSize: '34px',
                    color: '#1a1a1a',
                    whiteSpace: 'nowrap',
                    margin: 0,
                    position: 'absolute',
                  }}
                >
                  {selectedTemplate ? `Creating: ${selectedTemplate.name}` : "Let's create a PowerPoint"}
                </motion.h1>
              )}
            </AnimatePresence>
          </div>
          </div>
        </div>

        <div style={{ margin: 0, textAlign: 'center', marginTop: 0, marginBottom: 32, height: 20, display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
          <AnimatePresence mode="wait">
            {selectedTemplate ? (
              <motion.span
                key="selected"
                style={{ fontSize: '14px', color: '#464646' }}
                initial={{ opacity: 0, scale: 0.92 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.92, transition: { duration: 0.12 } }}
                transition={{ type: 'spring', stiffness: 300, damping: 13, mass: 0.7, delay: 0.45 }}
              >
                Type the details needed to build your presentation
              </motion.span>
            ) : (
              <motion.div
                key="default"
                style={{ display: 'flex', gap: '0.3em', flexWrap: 'wrap', justifyContent: 'center' }}
                initial={{ opacity: 0 }}
                animate={{ opacity: introPhase === 'reveal' || introPhase === 'done' ? 1 : 0 }}
                exit={{ opacity: 0, transition: { duration: 0.12 } }}
                transition={{ duration: 0.3 }}
              >
                {'What type of presentation do you need?'.split(' ').map((word, i) => (
                  <motion.span
                    key={i}
                    style={{ fontSize: '14px', color: '#464646', display: 'inline-block' }}
                    initial={{ opacity: 0 }}
                    animate={{
                      opacity: introPhase === 'reveal' || introPhase === 'done' ? 1 : 0,
                    }}
                    transition={{
                      duration: 0.6,
                      ease: [0.22, 1, 0.36, 1],
                      delay: introPhase === 'reveal' || introPhase === 'done' ? 0.05 + i * 0.06 : 0,
                    }}
                  >
                    {word}
                  </motion.span>
                ))}
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Input area - passed as children */}
        {children}
      </div>

      {/* Card grid - vertical, multi-column, wrapping */}
      <section ref={sectionRef} className="mb-10" style={{ padding: `0 80px ${sectionBottomPadding}px` }}>
        <motion.p
          className="font-heading"
          style={{ fontSize: '18px', fontWeight: 600, color: '#464646', margin: '0 0 16px', textAlign: 'center' }}
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease, delay: 0.1 }}
        >Powered by dedicated document agents:</motion.p>
        <div
          ref={gridRef}
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(3, minmax(0, 400px))',
            gap: 16,
            justifyContent: 'center',
          }}
        >
          {agenticTemplates.map((template, i) => (
            <motion.div
              key={template.id}
              style={{ height: 180 }}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{
                duration: 0.5,
                ease,
                delay: 0.1 + i * 0.05,
              }}
            >
              <Slot
                name="template-card"
                parent="selection-content"
                variants={templateCardVariants}
                template={template}
                onClick={() => onCardClick(template)}
                selected={selectedTemplateId === template.id}
              />
            </motion.div>
          ))}
        </div>
      </section>
    </div>
  )
}

HeroContentGrid.displayName = 'HeroContentGrid'
