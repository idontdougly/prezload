// Modern geometric icons for templates - filled shapes style
const iconConfigs = {
  briefcase: {
    colors: ['#3B82F6', '#60A5FA'],
    render: (size) => (
      <>
        <rect x="3" y="10" width="18" height="14" rx="2" fill="#3B82F6" />
        <rect x="7" y="6" width="10" height="6" rx="1" fill="#60A5FA" />
      </>
    ),
  },
  clipboard: {
    colors: ['#3B82F6', '#93C5FD'],
    render: (size) => (
      <>
        <rect x="6" y="4" width="14" height="20" rx="2" fill="#3B82F6" />
        <rect x="9" y="8" width="8" height="2" rx="0.5" fill="#93C5FD" />
        <rect x="9" y="12" width="8" height="2" rx="0.5" fill="#93C5FD" />
        <rect x="9" y="16" width="5" height="2" rx="0.5" fill="#93C5FD" />
      </>
    ),
  },
  'message-square': {
    colors: ['#8B5CF6', '#A78BFA'],
    render: (size) => (
      <>
        <path d="M4 6C4 4.89543 4.89543 4 6 4H20C21.1046 4 22 4.89543 22 6V18C22 19.1046 21.1046 20 20 20H10L6 24V20H6C4.89543 20 4 19.1046 4 18V6Z" fill="#8B5CF6" />
        <rect x="8" y="9" width="10" height="2" rx="0.5" fill="#C4B5FD" />
        <rect x="8" y="13" width="6" height="2" rx="0.5" fill="#C4B5FD" />
      </>
    ),
  },
  'bar-chart': {
    colors: ['#F59E0B', '#FBBF24'],
    render: (size) => (
      <>
        <rect x="5" y="14" width="5" height="10" rx="1" fill="#FBBF24" />
        <rect x="12" y="8" width="5" height="16" rx="1" fill="#F59E0B" />
        <rect x="19" y="4" width="5" height="20" rx="1" fill="#D97706" />
      </>
    ),
  },
  sparkles: {
    colors: ['#EC4899', '#F472B6'],
    render: (size) => (
      <>
        <path d="M13 4L14.5 9.5L20 11L14.5 12.5L13 18L11.5 12.5L6 11L11.5 9.5L13 4Z" fill="#EC4899" />
        <circle cx="20" cy="6" r="2.5" fill="#F472B6" />
        <circle cx="8" cy="20" r="2" fill="#F472B6" />
      </>
    ),
  },
  document: {
    colors: ['#3B82F6', '#60A5FA'],
    render: (size) => (
      <>
        <rect x="4" y="2" width="16" height="22" rx="2" fill="#60A5FA" />
        <rect x="8" y="4" width="14" height="20" rx="2" fill="#3B82F6" />
        <rect x="11" y="9" width="8" height="1.5" rx="0.5" fill="#BFDBFE" />
        <rect x="11" y="13" width="8" height="1.5" rx="0.5" fill="#BFDBFE" />
        <rect x="11" y="17" width="5" height="1.5" rx="0.5" fill="#BFDBFE" />
      </>
    ),
  },
  folder: {
    colors: ['#D97706', '#F59E0B'],
    render: (size) => (
      <>
        <path d="M2 8C2 6.89543 2.89543 6 4 6H10L12 8H22C23.1046 8 24 8.89543 24 10V22C24 23.1046 23.1046 24 22 24H4C2.89543 24 2 23.1046 2 22V8Z" fill="#F59E0B" />
        <rect x="2" y="10" width="22" height="14" rx="2" fill="#D97706" />
      </>
    ),
  },
  diamond: {
    colors: ['#D97706', '#FBBF24'],
    render: (size) => (
      <>
        <path d="M13 3L23 13L13 23L3 13L13 3Z" fill="#FBBF24" />
        <path d="M13 7L19 13L13 19L7 13L13 7Z" fill="#D97706" />
      </>
    ),
  },
  stack: {
    colors: ['#3B82F6', '#93C5FD'],
    render: (size) => (
      <>
        <rect x="2" y="6" width="14" height="10" rx="1" fill="#93C5FD" />
        <rect x="5" y="4" width="14" height="10" rx="1" fill="#60A5FA" />
        <rect x="8" y="2" width="14" height="10" rx="1" fill="#3B82F6" />
      </>
    ),
  },
  circle: {
    colors: ['#10B981', '#34D399'],
    render: (size) => (
      <>
        <circle cx="13" cy="13" r="11" fill="#34D399" />
        <circle cx="13" cy="13" r="6" fill="#10B981" />
      </>
    ),
  },
}

export function TemplateIcon({ icon = 'document', size = 32, className = '' }) {
  const config = iconConfigs[icon] || iconConfigs.document
  const scale = size / 26

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 26 26"
      className={className}
      xmlns="http://www.w3.org/2000/svg"
    >
      {config.render(size)}
    </svg>
  )
}

export function TemplateIconCircle({ icon = 'document', size = 48, className = '' }) {
  return (
    <div
      className={`flex items-center justify-center ${className}`}
      style={{
        width: size,
        height: size,
      }}
    >
      <TemplateIcon icon={icon} size={size * 0.7} />
    </div>
  )
}

export default TemplateIcon
