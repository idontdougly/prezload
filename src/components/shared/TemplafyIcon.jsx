import { useMemo } from 'react'
import { generate, pickColors } from '../../utils/templafyIcons'

/**
 * TemplafyIcon - renders a unique randomized Templafy brand-shape icon.
 *
 * Each instance generates a unique icon on mount (stable across re-renders).
 * Pass a `seed` string to get a deterministic-per-instance icon that stays
 * consistent across re-renders but still looks random.
 *
 * Uses a 3-color palette: each icon picks 2 colors based on seed.
 * Solid shapes use one color, transparent shapes use the other.
 * The background matches the transparent shape color (light tint).
 *
 * Props:
 *  - size    Icon size in px (default: 40)
 *  - seed    Optional string to key the memoization (default: random on mount)
 *  - className  Optional className for the wrapper
 *  - style   Optional inline styles for the wrapper (background is auto-set from palette)
 *  - hoverSwap If true, parent hover swaps 100%/50% opacities (default: false)
 *  - color   Legacy single-color override (disables palette)
 */
export function TemplafyIcon({ color, size = 40, seed, className, style, hoverSwap = false }) {
  const { svg, bgColor } = useMemo(() => {
    if (color) {
      // Legacy single-color mode
      return { svg: generate({ color, size, seed }), bgColor: null }
    }
    const colors = pickColors(seed)
    return {
      svg: generate({ size, seed, solidColor: colors.solidColor, fadeColor: colors.fadeColor }),
      bgColor: colors.bgColor,
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [color, size, seed])

  const mergedStyle = {
    display: 'inline-flex',
    lineHeight: 0,
    ...(bgColor && !style?.background ? { background: bgColor } : {}),
    ...style,
  }

  return (
    <span
      className={`${hoverSwap ? 'templafy-icon-hover-swap' : ''} ${className || ''}`}
      style={mergedStyle}
      dangerouslySetInnerHTML={{ __html: svg }}
    />
  )
}

/**
 * Get the palette colors for a given seed (useful for styling containers).
 */
TemplafyIcon.getColors = pickColors

export default TemplafyIcon
