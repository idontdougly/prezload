export function TopBar({ title, rightContent, centerContent }) {
  return (
    <div
      data-component="TopBar"
      style={{
        display: 'flex',
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: '12px 16px 12px 32px',
        minHeight: '48px',
        marginTop: '10px',
        background: 'transparent',
        borderBottom: '1px solid #DFDFDF',
        flexShrink: 0,
        position: 'relative',
      }}
    >
      <div className="flex items-center gap-3" style={{ flexShrink: 0 }}>
        {title}
      </div>
      {centerContent && (
        <div className="flex items-center" style={{ position: 'absolute', left: '50%', transform: 'translateX(-50%)' }}>
          {centerContent}
        </div>
      )}
      {rightContent && <div className="flex items-center">{rightContent}</div>}
    </div>
  )
}
