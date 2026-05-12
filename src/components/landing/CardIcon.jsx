const CARD_ICON_STYLES = `
  .tc-star-big { animation: none; }
  .tc-star-small { animation: none; }
  .tc-text-line { animation: none; }
  .tc-text-line-2 { animation: none; }

  @keyframes tc-float-up {
    0% { opacity: 1; transform: translateY(0); }
    50% { opacity: 1; transform: translateY(-2px); }
    70% { opacity: 0; transform: translateY(-6px); }
    71% { opacity: 0; transform: translateY(4px); }
    100% { opacity: 1; transform: translateY(0); }
  }
  @keyframes tc-float-up-small {
    0% { opacity: 1; transform: translateY(-1px); }
    50% { opacity: 1; transform: translateY(-3px); }
    70% { opacity: 0; transform: translateY(-7px); }
    71% { opacity: 0; transform: translateY(2px); }
    100% { opacity: 1; transform: translateY(-1px); }
  }
  @keyframes tc-line-fade {
    0% { opacity: 1; }
    40% { opacity: 0; }
    50% { opacity: 0; }
    80% { opacity: 1; }
    100% { opacity: 1; }
  }
  @keyframes tc-line-grow {
    0% { stroke-dasharray: 10; stroke-dashoffset: 0; }
    40% { stroke-dasharray: 10; stroke-dashoffset: 0; }
    50% { stroke-dasharray: 0.01 10; stroke-dashoffset: 0; }
    60% { stroke-dasharray: 0.5 10; stroke-dashoffset: 0; }
    80% { stroke-dasharray: 10; stroke-dashoffset: 0; }
    100% { stroke-dasharray: 10; stroke-dashoffset: 0; }
  }
`

export function CardIcon({ size = 24, color = 'currentColor' }) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width={size} height={size} viewBox="0 0 24 24" fill="none" className="tc-card-icon">
      <style>{CARD_ICON_STYLES}</style>
      <path d="M11.5 4.48499H7.78216C4.84281 4.48499 3 6.56617 3 9.51136V15.1274C3 18.0726 4.83405 20.1537 7.78216 20.1537H16.2159C19.165 20.1537 21 18.0726 21 15.1274V12.4573" stroke={color} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
      <path className="tc-text-line" d="M7.04108 11.4021L8.96055 11.4021" stroke={color} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
      <path className="tc-text-line-2" d="M7.04108 15.1618H14.2703" stroke={color} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
      <path className="tc-star-big" d="M45.7619 0C39.5487 16.3019 44.492 34.7506 58.0237 45.7619C41.7218 39.5487 23.2731 44.492 12.2619 58.0237C18.475 41.7218 13.5317 23.2731 0 12.2619C16.3019 18.475 34.7506 13.5317 45.7619 0Z" fill={color} transform="translate(14.46,3.90) scale(0.0862)"/>
      <path className="tc-star-small" d="M45.7619 0C39.5487 16.3019 44.492 34.7506 58.0237 45.7619C41.7218 39.5487 23.2731 44.492 12.2619 58.0237C18.475 41.7218 13.5317 23.2731 0 12.2619C16.3019 18.475 34.7506 13.5317 45.7619 0Z" fill={color} transform="translate(12.08,9.05) scale(0.0397)"/>
    </svg>
  )
}
