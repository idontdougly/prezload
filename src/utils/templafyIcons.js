/**
 * Templafy Icons - generates unique deterministic brand-shape SVG icons.
 *
 * Rules:
 * - 2×2 grid of Templafy brand shapes
 * - 2–4 shapes per icon, picked randomly
 * - Wide shapes (2×1) span a full row
 * - If only 2 small shapes, they must be diagonal
 * - Each icon must have both 100% and 50% opacity shapes
 * - Shapes are randomly rotated (0°/90°/180°/270°) and flipped
 * - Color is always #3355F5
 * - Given the same seed, the same icon is always produced
 */

// Small (1×1) shapes - viewBox 180×180
const S1 = [
  { p: 'M180 90C180 139.706 139.706 180 90 180C40.2944 180 0 139.706 0 90C0 40.2944 40.2944 0 90 0C139.706 0 180 40.2944 180 90Z' },
  { p: 'M90 180C40.2944 180 0 139.706 0 90C0 40.2944 40.2944 0 90 0L180 0L180 180L90 180Z' },
  { p: 'M0 0H180V180H0Z' },
  { p: 'M0 0H180V180H100C44.7715 180 0 135.228 0 80V0Z' },
  { p: 'M0 0H80C135.228 0 180 44.7715 180 100V180H100C44.7715 180 0 135.228 0 80V0Z' },
  { p: 'M90 0C139.674 0 180 40.3257 180 90V180H90C40.3302 180 0 139.674 0 90C0.00455812 40.3257 40.3302 0 90 0Z' },
  { p: 'M0 180L180 180C180 80.5888 99.4112 0 0 0L0 180Z', f: 'evenodd' },
]

// Wide (2×1) shapes - viewBox 360×180
const S2 = [
  { p: 'M90 180C40.2944 180 0 139.706 0 90C0 40.2944 40.2944 0 90 0L360 0L360 180L90 180Z' },
  { p: 'M0 0H360V180H0Z' },
  { p: 'M0 0H360V180H100C44.7715 180 0 135.228 0 80V0Z' },
  { p: 'M0 0H260C315.228 0 360 44.7715 360 100V180H100C44.7715 180 0 135.228 0 80V0Z' },
]

// Simple seeded PRNG (mulberry32)
function createRng(seed) {
  let h = 0
  for (let i = 0; i < seed.length; i++) {
    h = Math.imul(31, h) + seed.charCodeAt(i) | 0
  }
  // Ensure non-zero
  let s = (h >>> 0) || 1
  return function () {
    s |= 0; s = s + 0x6D2B79F5 | 0
    let t = Math.imul(s ^ s >>> 15, 1 | s)
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t
    return ((t ^ t >>> 14) >>> 0) / 4294967296
  }
}

const CELL = 180
const GAP = 16
const GRID_SIZE = CELL * 2 + GAP

const CELL_POS = {
  TL: { x: 0, y: 0 },
  TR: { x: CELL + GAP, y: 0 },
  BL: { x: 0, y: CELL + GAP },
  BR: { x: CELL + GAP, y: CELL + GAP },
}

const WIDE_POS = {
  TOP: { x: 0, y: 0 },
  BOT: { x: 0, y: CELL + GAP },
}

function generateLayout(rand) {
  const topWide = rand() < 0.25
  const botWide = rand() < 0.25
  const slots = []

  if (topWide) {
    slots.push({ pos: 'TOP', wide: true })
  } else {
    if (rand() < 0.6) slots.push({ pos: 'TL', wide: false })
    if (rand() < 0.6) slots.push({ pos: 'TR', wide: false })
  }

  if (botWide) {
    slots.push({ pos: 'BOT', wide: true })
  } else {
    if (rand() < 0.6) slots.push({ pos: 'BL', wide: false })
    if (rand() < 0.6) slots.push({ pos: 'BR', wide: false })
  }

  if (slots.length < 2 || slots.length > 4) return generateLayout(rand)

  const small = slots.filter(s => !s.wide)
  if (small.length === 2 && slots.length === 2) {
    const positions = small.map(s => s.pos)
    const isDiagonal =
      (positions.includes('TL') && positions.includes('BR')) ||
      (positions.includes('TR') && positions.includes('BL'))
    if (!isDiagonal) return generateLayout(rand)
  }

  return slots
}

function assignOpacities(n, rand) {
  const ops = Array.from({ length: n }, () => rand() < 0.5 ? 1 : 0.5)

  if (!ops.includes(1)) ops[Math.floor(rand() * n)] = 1
  if (!ops.includes(0.5)) {
    for (let i = 0; i < n; i++) {
      if (ops[i] === 1 && ops.filter(o => o === 1).length > 1) {
        ops[i] = 0.5
        break
      }
    }
    if (!ops.includes(0.5)) ops[n - 1] = 0.5
  }

  return ops
}

function pickFrom(arr, rand) {
  return arr[Math.floor(rand() * arr.length)]
}

// 3-color palette - each icon uses 2 of these
const PALETTE = ['#4A61ED', '#C7A65D', '#323232']

// Light tint backgrounds for each palette color
const PALETTE_BG = {
  '#4A61ED': '#ECEEF9',
  '#C7A65D': '#F5F0E4',
  '#323232': '#EBEBEB',
}

/**
 * Pick 2 colors from the palette deterministically based on seed.
 * Returns { solidColor, fadeColor, bgColor }.
 * fadeColor is used for transparent shapes AND is the basis for the background.
 */
export function pickColors(seed) {
  const rand = seed ? createRng(seed) : Math.random
  // Pick 2 of 3 colors
  const skipIndex = Math.floor(rand() * PALETTE.length)
  const chosen = PALETTE.filter((_, i) => i !== skipIndex)
  // Randomly assign which is solid vs fade
  const swap = rand() < 0.5
  const solidColor = swap ? chosen[1] : chosen[0]
  const fadeColor = swap ? chosen[0] : chosen[1]
  const bgColor = PALETTE_BG[fadeColor] || '#F0F0F0'
  return { solidColor, fadeColor, bgColor }
}

function renderShape(shape, x, y, w, h, rot, flip, color, opacity, scaleX) {
  const transforms = [`translate(${x},${y})`]
  if (scaleX !== 1) transforms.push(`scale(${scaleX},1)`)
  if (flip) transforms.push(`translate(${w},0) scale(-1,1)`)
  if (rot) transforms.push(`rotate(${rot},${w / 2},${h / 2})`)

  const fillRule = shape.f ? ` fill-rule="${shape.f}" clip-rule="${shape.f}"` : ''
  const opClass = opacity === 1 ? 'ti-full' : 'ti-half'
  return `<g transform="${transforms.join(' ')}"><path class="${opClass}" d="${shape.p}" fill="${color}"${fillRule}/></g>`
}

/**
 * Generate a Templafy icon SVG string.
 * If a seed is provided, the same seed always produces the same icon.
 *
 * @param {{ color?: string, size?: number, seed?: string, solidColor?: string, fadeColor?: string }} options
 * @returns {string} SVG markup
 */
export function generate({ color, size = 40, seed, solidColor, fadeColor } = {}) {
  const rand = seed ? createRng(seed) : Math.random
  const layout = generateLayout(rand)
  const opacities = assignOpacities(layout.length, rand)
  let content = ''

  // Use the 2-color system if solidColor/fadeColor provided, otherwise fall back to single color
  const useTwoColor = solidColor && fadeColor

  layout.forEach((slot, i) => {
    const shape = slot.wide ? pickFrom(S2, rand) : pickFrom(S1, rand)
    const pos = slot.wide ? WIDE_POS[slot.pos] : CELL_POS[slot.pos]
    const w = slot.wide ? 360 : 180
    const rot = slot.wide ? pickFrom([0, 180], rand) : pickFrom([0, 90, 180, 270], rand)
    const flip = rand() < 0.3
    const scaleX = slot.wide ? GRID_SIZE / 360 : 1

    const shapeColor = useTwoColor
      ? (opacities[i] === 1 ? solidColor : fadeColor)
      : (color || '#3355F5')

    content += renderShape(shape, pos.x, pos.y, w, 180, rot, flip, shapeColor, opacities[i], scaleX)
  })

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${GRID_SIZE} ${GRID_SIZE}" width="${size}" height="${size}">${content}</svg>`
}

export default { generate, pickColors }
