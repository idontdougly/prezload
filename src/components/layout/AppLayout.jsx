import { useState, createContext, useContext } from 'react'
import { AppSidebar } from './AppSidebar'
import { TopBar } from './TopBar'
import { Slot } from '../../prototype/Slot'
import { useDocument, STAGES } from '../../contexts/DocumentContext'

const LayoutContext = createContext({ sidebarCollapsed: false, contentOffset: 264 })

export function useLayout() {
  return useContext(LayoutContext)
}

const sidebarVariants = [AppSidebar]
const topbarVariants = [TopBar]

export function AppLayout({ children, topBarTitle, topBarRight, topBarCenter, hideTopBar, bottomBar, activeSection = 'create', onSectionChange }) {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(true)
  const { stage } = useDocument()
  const hideSidebar = stage === STAGES.PROFILE

  const sidebarWidth = sidebarCollapsed ? 80 : 256
  const contentOffset = hideSidebar ? 0 : sidebarWidth + 8

  return (
    <LayoutContext.Provider value={{ sidebarCollapsed, contentOffset }}>
      <div className="h-screen overflow-hidden" data-component="AppLayout" style={{ backgroundColor: 'var(--page-bg)', transition: 'background-color 0.3s ease' }}>
        {!hideSidebar && (
          <Slot
            name="sidebar"
            variants={sidebarVariants}
            collapsed={sidebarCollapsed}
            onToggleCollapse={() => setSidebarCollapsed(c => !c)}
            activeSection={activeSection}
            onSectionChange={onSectionChange || (() => {})}
          />
        )}
        <div className="h-full flex flex-col" style={{ marginLeft: contentOffset, transition: 'margin-left 0.25s cubic-bezier(0.4, 0, 0.2, 1)' }}>
          {!hideTopBar && (
            <Slot
              name="topbar"
              variants={topbarVariants}
              title={topBarTitle}
              centerContent={topBarCenter}
              rightContent={topBarRight}
            />
          )}
          {children}
          {bottomBar && (
            <div style={{
              flexShrink: 0,
              borderTop: '1px solid #DFDFDF',
              background: '#fff',
              padding: '12px 24px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'flex-end',
            }}>
              {bottomBar}
            </div>
          )}
        </div>
      </div>
    </LayoutContext.Provider>
  )
}
