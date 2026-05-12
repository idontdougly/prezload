// Parameterised SVG slide cover previews.
// All colours reference palette role tokens — no hardcoded hex.
// Each component accepts { palette, fontFamily }.

export function MinimalistSlide({ palette, fontFamily }) {
  const { primary, dark, light } = palette
  return (
    <svg viewBox="0 0 320 180" xmlns="http://www.w3.org/2000/svg" style={{ display: 'block', width: '100%' }}>
      <rect width="320" height="180" fill={light} />
      {/* Primary left accent bar */}
      <rect x="0" y="0" width="5" height="180" fill={primary} />
      {/* Subtle top-right corner wash */}
      <rect x="260" y="0" width="60" height="60" fill={primary} opacity="0.05" />
      {/* Title */}
      <text x="26" y="80" fontFamily={fontFamily} fontSize="18" fontWeight="700" fill={dark}>
        Quarterly Review
      </text>
      {/* Subtitle */}
      <text x="26" y="96" fontFamily={fontFamily} fontSize="9" fill={dark} opacity="0.5" letterSpacing="0.3">
        Strategy Overview · 2025
      </text>
      {/* Primary rule */}
      <rect x="26" y="109" width="44" height="1.5" fill={primary} opacity="0.5" rx="1" />
      {/* Footer */}
      <text x="26" y="165" fontFamily={fontFamily} fontSize="7" fill={dark} opacity="0.3" letterSpacing="1.5">
        COMPANY NAME
      </text>
    </svg>
  )
}

export function ProfessionalSlide({ palette, fontFamily }) {
  const { primary, secondary, highlight, dark, light } = palette
  return (
    <svg viewBox="0 0 320 180" xmlns="http://www.w3.org/2000/svg" style={{ display: 'block', width: '100%' }}>
      <rect width="320" height="180" fill={dark} />
      {/* Header band */}
      <rect x="0" y="0" width="320" height="46" fill={primary} opacity="0.18" />
      {/* Highlight accent under header */}
      <rect x="24" y="44" width="52" height="2.5" fill={highlight} />
      {/* Title */}
      <text x="24" y="82" fontFamily={fontFamily} fontSize="18" fontWeight="700" fill={light}>
        Quarterly Review
      </text>
      {/* Subtitle */}
      <text x="24" y="99" fontFamily={fontFamily} fontSize="9" fill={highlight} opacity="0.9">
        Strategy Overview · 2025
      </text>
      {/* Hairline separator */}
      <rect x="24" y="110" width="200" height="0.75" fill={light} opacity="0.1" />
      {/* Right accent panel */}
      <rect x="222" y="58" width="98" height="122" fill={secondary} opacity="0.15" rx="6" />
      {/* Subtle circle in panel */}
      <circle cx="271" cy="119" r="30" fill={primary} opacity="0.1" />
      {/* Footer */}
      <text x="24" y="165" fontFamily={fontFamily} fontSize="7" fill={light} opacity="0.3">
        Company Name · Confidential
      </text>
    </svg>
  )
}

export function ColourfulSlide({ palette, fontFamily }) {
  const { primary, secondary, highlight, light } = palette
  return (
    <svg viewBox="0 0 320 180" xmlns="http://www.w3.org/2000/svg" style={{ display: 'block', width: '100%' }}>
      <rect width="320" height="180" fill={primary} />
      {/* Large partial circle top-right */}
      <circle cx="292" cy="-18" r="108" fill={highlight} opacity="0.22" />
      {/* Secondary block bottom-right */}
      <rect x="162" y="108" width="158" height="72" fill={secondary} opacity="0.32" rx="10" />
      {/* Small highlight accent bottom-left */}
      <circle cx="28" cy="156" r="18" fill={highlight} opacity="0.28" />
      {/* Short divider above title */}
      <rect x="24" y="62" width="32" height="3" fill={light} opacity="0.6" rx="1.5" />
      {/* Title */}
      <text x="24" y="81" fontFamily={fontFamily} fontSize="19" fontWeight="700" fill={light}>
        Quarterly Review
      </text>
      {/* Subtitle */}
      <text x="24" y="99" fontFamily={fontFamily} fontSize="9" fill={light} opacity="0.75">
        Strategy Overview · 2025
      </text>
    </svg>
  )
}
