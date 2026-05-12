// MorphGuy shape system — all paths use a shared "0 0 180 220" viewBox.
// Shapes fill approximately y:40–220, so one universal eye/shadow config
// works across every shape without per-shape tuning.
//
// Index 0 is the hexagon — the default shown when not in agentic mode.
// Shapes 1–20 correspond to Shapes.svg and Shapes-1.svg … Shapes-20.svg
// from the Agent Shapes design file.

// ─── Universal config ─────────────────────────────────────────────────────────
// All geometry is in the 180×220 viewBox coordinate space.
export const MORPH_CONFIG = {
  width: 62,                                      // rendered px
  height: 75,                                     // rendered px at width=62
  shadow: { x: 36, y: 82, width: 109, height: 54, rx: 14 },
  eyeCy: 110,
  eyeL: 70,
  eyeR: 110,
  eyeRx: 11,
  starTransform: 'translate(-5, 26)',
  star: 'M45.7619 0C39.5487 16.3019 44.492 34.7506 58.0237 45.7619C41.7218 39.5487 23.2731 44.492 12.2619 58.0237C18.475 41.7218 13.5317 23.2731 0 12.2619C16.3019 18.475 34.7506 13.5317 45.7619 0Z',
}

// ─── Template appearance helper ───────────────────────────────────────────────
// Returns { color, shapeIndex } for any template.
// Agentic templates carry explicit color+shape; standard templates get a
// consistent assignment derived from their id so the same template always
// gets the same morph guy.

const FALLBACK_COLORS = [
  '#4A61ED', '#2D7A4A', '#8B6914', '#A03A3A', '#6B3FA0',
  '#9A5B2F', '#2E5C8A', '#5C7A1F', '#2A7A6B', '#464646',
]

export function getTemplateAppearance(template) {
  if (template?.color != null && template?.shape != null) {
    return { color: template.color, shapeIndex: template.shape }
  }
  let hash = 0
  const id = template?.id ?? ''
  for (let i = 0; i < id.length; i++) hash = ((hash << 5) - hash) + id.charCodeAt(i)
  const h = Math.abs(hash)
  return {
    color: FALLBACK_COLORS[h % FALLBACK_COLORS.length],
    shapeIndex: h % AGENT_SHAPES.length,
  }
}

// ─── Shape paths ──────────────────────────────────────────────────────────────
export const AGENT_SHAPES = [
  // 0 — Hexagon (default / non-agentic body)
  'M116.525 54C129.726 54 141.924 61.0518 148.525 72.499L175.05 118.501C181.65 129.948 181.65 144.052 175.05 155.499L148.525 201.501C141.924 212.948 129.726 220 116.525 220H63.4751C50.2741 220 38.0758 212.948 31.4753 201.501L4.95038 155.499C-1.65013 144.052 -1.65013 129.948 4.95038 118.501L31.4753 72.499C38.0758 61.0518 50.2741 54 63.4751 54L116.525 54Z',

  // 1 — Circle
  'M180 129.589C180 179.522 139.706 220 90 220C40.2944 220 0 179.522 0 129.589C0 79.6564 40.2944 39.1781 90 39.1781C139.706 39.1781 180 79.6564 180 129.589Z',

  // 2 — D-right (flat right edge, semicircle on left)
  'M90.411 220C40.4784 220 4.80506e-07 179.522 1.07324e-06 129.589V129.589C1.66597e-06 79.6565 40.4784 39.1781 90.411 39.1781L164 39.1781C172.837 39.1781 180 46.3415 180 55.1781L180 204C180 212.837 172.837 220 164 220L90.411 220Z',

  // 3 — D-top (flat top edge, semicircle on bottom)
  'M180.822 129.178C180.822 179.111 140.344 219.589 90.4109 219.589V219.589C40.4784 219.589 -1.87931e-05 179.111 -2.31529e-05 129.178L-2.95783e-05 55.5891C-3.03499e-05 46.7525 7.16341 39.5891 16 39.5891L164.822 39.5891C173.658 39.5891 180.822 46.7525 180.822 55.5891L180.822 129.178Z',

  // 4 — D-left (flat left edge, semicircle on right)
  'M89.589 39.1781C139.522 39.1781 180 79.6565 180 129.589V129.589C180 179.522 139.522 220 89.589 220L16 220C7.16344 220 -7.59085e-06 212.837 -7.2046e-06 204L-6.99383e-07 55.1781C-3.13125e-07 46.3416 7.16344 39.1781 16 39.1781L89.589 39.1781Z',

  // 5 — D-bottom (flat bottom edge, semicircle on top)
  'M-9.82305e-09 130C-4.39793e-09 80.0674 40.4784 39.5891 90.411 39.5891V39.5891C140.344 39.5891 180.822 80.0674 180.822 130L180.822 203.589C180.822 212.426 173.658 219.589 164.822 219.589L16 219.589C7.16346 219.589 -1.87785e-08 212.426 -1.78184e-08 203.589L-9.82305e-09 130Z',

  // 6 — Rounded square (rect y=40 w=180 h=180 rx=40, converted to path)
  'M40,40 L140,40 A40,40 0 0,1 180,80 L180,180 A40,40 0 0,1 140,220 L40,220 A40,40 0 0,1 0,180 L0,80 A40,40 0 0,1 40,40 Z',

  // 7 — Corner: large arc cuts bottom-left
  'M0 56C0 47.1634 7.16344 40 16 40H164C172.837 40 180 47.1634 180 56V204C180 212.837 172.837 220 164 220H100C44.7715 220 0 175.228 0 120V56Z',

  // 8 — Corner: large arc cuts bottom-right
  'M16 220C7.16344 220 -3.13124e-07 212.837 -6.99382e-07 204L-7.16867e-06 56C-7.55493e-06 47.1634 7.16344 40 16 40L164 40C172.837 40 180 47.1634 180 56L180 120C180 175.228 135.228 220 80 220L16 220Z',

  // 9 — Corner: large arc cuts top-right
  'M180 204C180 212.837 172.837 220 164 220L16 220C7.16344 220 -6.26248e-07 212.837 -1.39876e-06 204L-1.43373e-05 56C-1.51099e-05 47.1635 7.16343 40 16 40L80 40C135.228 40 180 84.7715 180 140L180 204Z',

  // 10 — Corner: large arc cuts top-left
  'M164 40C172.837 40 180 47.1634 180 56L180 204C180 212.837 172.837 220 164 220L16 220C7.16344 220 -7.55493e-06 212.837 -7.16867e-06 204L-4.37114e-06 140C-1.95703e-06 84.7715 44.7715 40 100 40L164 40Z',

  // 11 — Diagonal corners: arcs cut top-left & bottom-right
  'M0 56C0 47.1634 7.16344 40 16 40H100C144.183 40 180 75.8172 180 120V204C180 212.837 172.837 220 164 220H80C35.8172 220 0 184.183 0 140V56Z',

  // 12 — Diagonal corners: arcs cut top-right & bottom-left
  'M164 40C172.837 40 180 47.1634 180 56L180 140C180 184.183 144.183 220 100 220L16 220C7.16344 220 -7.55493e-06 212.837 -7.16867e-06 204L-3.49691e-06 120C-1.56562e-06 75.8172 35.8172 40 80 40L164 40Z',

  // 13 — Stadium A (pill, open top)
  'M90 40C139.674 40 180 80.3256 180 130V204C180 212.837 172.837 220 164 220H90C40.3302 220 0 179.674 0 130C0.00455812 80.3256 40.3302 40 90 40Z',

  // 14 — Stadium B (pill, open left)
  'M180 130C180 179.674 139.674 220 90 220L16 220C7.16344 220 -7.55493e-06 212.837 -7.16867e-06 204L-3.93402e-06 130C-1.76289e-06 80.3302 40.3256 40 90 40C139.674 40.0046 180 80.3302 180 130Z',

  // 15 — Stadium C (pill, open bottom)
  'M90 220C40.3257 220 3.52538e-06 179.674 7.86805e-06 130L1.43373e-05 56C1.51099e-05 47.1634 7.16346 40 16 40L90 40C139.67 40 180 80.3256 180 130C179.995 179.674 139.67 220 90 220Z',

  // 16 — Stadium D (pill, open right)
  'M-3.93402e-06 130C-6.10536e-06 80.3257 40.3256 40 90 40L164 40C172.837 40 180 47.1634 180 56L180 130C180 179.67 139.674 220 90 220C40.3256 219.995 -1.76289e-06 179.67 -3.93402e-06 130Z',

  // 17 — Sweep A (arc sweeps from top-left to bottom-right)
  'M8.09012e-06 204C7.70386e-06 212.837 7.16345 220 16 220L164 220C172.837 220 180.074 212.812 179.299 204.01C171.672 117.357 102.643 48.3283 15.9901 40.7005C7.18763 39.9257 1.49457e-05 47.1634 1.45594e-05 56L8.09012e-06 204Z',

  // 18 — Sweep B (arc sweeps from top-right to bottom-left)
  'M16 40C7.16347 40 3.03686e-05 47.1634 2.95961e-05 56L1.66576e-05 204C1.5885e-05 212.837 7.18764 220.074 15.9902 219.299C102.643 211.672 171.672 142.643 179.299 55.9901C180.074 47.1876 172.837 40 164 40L16 40Z',

  // 19 — Sweep C (arc sweeps from bottom-left to top-right)
  'M180 56C180 47.1634 172.837 40 164 40L16 40C7.16343 40 -0.0743338 47.1876 0.700521 55.9902C8.32827 142.643 77.357 211.672 164.01 219.299C172.812 220.074 180 212.837 180 204L180 56Z',

  // 20 — Sweep D (arc sweeps from bottom-right to top-left)
  'M164 220C172.837 220 180 212.837 180 204L180 56C180 47.1634 172.812 39.9257 164.01 40.7005C77.357 48.3283 8.32826 117.357 0.700527 204.01C-0.0743269 212.812 7.16344 220 16 220L164 220Z',
]
