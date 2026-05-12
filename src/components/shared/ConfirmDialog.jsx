export function ConfirmDialog({ title, message, confirmLabel = 'Confirm', cancelLabel = 'Cancel', onConfirm, onCancel }) {
  return (
    <div style={{ position: 'fixed', inset: 0, zIndex: 1000, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <div style={{ position: 'absolute', inset: 0, background: 'rgba(0,0,0,0.35)' }} onClick={onCancel} />
      <div style={{
        position: 'relative',
        width: 384,
        background: '#FFFFFF',
        borderRadius: 12,
        boxShadow: '0px 0px 0px 1px rgba(41,48,56,0.02), 0px 4px 8px rgba(41,48,56,0.05), 0px 12px 24px rgba(41,48,56,0.05)',
        display: 'flex',
        flexDirection: 'column',
      }}>
        {/* Header */}
        <div style={{
          position: 'relative',
          display: 'flex',
          flexDirection: 'row',
          alignItems: 'flex-start',
          padding: '24px',
          borderRadius: '12px 12px 0 0',
          background: '#FFFFFF',
        }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 4, paddingRight: 40, flex: 1 }}>
            <p style={{
              margin: 0,
              fontFamily: "'Garant', serif",
              fontStyle: 'normal',
              fontWeight: 700,
              fontSize: 16,
              lineHeight: '20px',
              letterSpacing: '0.01em',
              color: '#323232',
            }}>{title}</p>
            <p style={{
              margin: 0,
              fontFamily: "'Open Sans', sans-serif",
              fontStyle: 'normal',
              fontWeight: 400,
              fontSize: 14,
              lineHeight: '20px',
              color: '#464646',
            }}>{message}</p>
          </div>
          {/* Close button */}
          <button
            onClick={onCancel}
            style={{
              position: 'absolute',
              right: 24,
              top: 22,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              width: 24,
              height: 24,
              border: 'none',
              background: 'none',
              cursor: 'pointer',
              borderRadius: 6,
              flexShrink: 0,
              color: '#464646',
              padding: 0,
            }}
            onMouseEnter={(e) => { e.currentTarget.style.background = '#f0f0f0' }}
            onMouseLeave={(e) => { e.currentTarget.style.background = 'none' }}
          >
            <svg width="12" height="12" viewBox="0 0 12 12" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M7.41393 5.99941L10.2444 8.82991L8.83021 10.2441L5.99971 7.41362L3.16991 10.2434L1.75569 8.82922L4.5855 5.99941L1.75569 3.1696L3.16991 1.75539L5.99971 4.5852L8.82883 1.75608L10.243 3.17029L7.41393 5.99941Z" fill="#464646"/>
            </svg>
          </button>
        </div>

        {/* Footer */}
        <div style={{
          display: 'flex',
          flexDirection: 'row',
          justifyContent: 'flex-end',
          alignItems: 'center',
          padding: '24px',
          gap: 8,
          borderRadius: '0 0 12px 12px',
          background: '#FFFFFF',
        }}>
          <button
            onClick={onCancel}
            style={{
              display: 'flex', flexDirection: 'row', justifyContent: 'center', alignItems: 'center',
              padding: '4px 12px', minHeight: 32, border: 'none', borderRadius: 6,
              background: 'rgba(50,50,50,0.13)', cursor: 'pointer',
              fontFamily: "'Open Sans', sans-serif", fontWeight: 600, fontSize: 14,
              lineHeight: '20px', color: '#464646', textAlign: 'center', whiteSpace: 'pre-line',
            }}
            onMouseEnter={(e) => { e.currentTarget.style.background = 'rgba(50,50,50,0.2)' }}
            onMouseLeave={(e) => { e.currentTarget.style.background = 'rgba(50,50,50,0.13)' }}
          >
            {cancelLabel}
          </button>
          <button
            onClick={onConfirm}
            style={{
              display: 'flex', flexDirection: 'row', justifyContent: 'center', alignItems: 'center',
              padding: '0px 12px', height: 32, border: 'none', borderRadius: 6,
              background: '#4A61ED', cursor: 'pointer',
              fontFamily: "'Open Sans', sans-serif", fontWeight: 600, fontSize: 14,
              lineHeight: '20px', color: '#FFFFFF',
            }}
            onMouseEnter={(e) => { e.currentTarget.style.background = '#3D54E0' }}
            onMouseLeave={(e) => { e.currentTarget.style.background = '#4A61ED' }}
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  )
}
