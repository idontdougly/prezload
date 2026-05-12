import { useState, useRef, useEffect, useCallback } from 'react'
import { ChevronDown } from 'lucide-react'

// PowerPoint slide templates with thumbnail references
const slideTemplates = [
  { id: 'slide-1', title: 'Company Overview', description: '16 slides', thumbnail: '/slides/Slide=Front5.jpg' },
  { id: 'slide-2', title: 'Project Kickoff', description: '12 slides', thumbnail: '/slides/Slide=Front3.jpg' },
  { id: 'slide-3', title: 'Quarterly Review', description: '20 slides', thumbnail: '/slides/Slide=Front3.jpg' },
  { id: 'slide-4', title: 'Sales Pitch', description: '14 slides', thumbnail: '/slides/Slide=Front4.jpg' },
  { id: 'slide-5', title: 'Product Launch', description: '18 slides', thumbnail: '/slides/Slide=Front4.jpg' },
  { id: 'slide-6', title: 'Team Update', description: '10 slides', thumbnail: '/slides/Slide=Front3.jpg' },
  { id: 'slide-7', title: 'Strategy Deck', description: '22 slides', thumbnail: '/slides/Slide=Front5.jpg' },
  { id: 'slide-8', title: 'Client Proposal', description: '15 slides', thumbnail: '/slides/Slide=Front5.jpg' },
  { id: 'slide-9', title: 'Marketing Plan', description: '11 slides', thumbnail: '/slides/Slide=Front3.jpg' },
  { id: 'slide-10', title: 'Budget Report', description: '8 slides', thumbnail: '/slides/Slide=Front5.jpg' },
  { id: 'slide-11', title: 'Training Deck', description: '24 slides', thumbnail: '/slides/Slide=Front3.jpg' },
  { id: 'slide-12', title: 'Investor Update', description: '16 slides', thumbnail: '/slides/Slide=Front4.jpg' },
  { id: 'slide-13', title: 'Workshop Slides', description: '30 slides', thumbnail: '/slides/Slide=Front3.jpg' },
  { id: 'slide-14', title: 'Annual Review', description: '26 slides', thumbnail: '/slides/Slide=Front4.jpg' },
]

const recentFolders = [
  { id: 'folder-1', title: 'Q1 Presentations' },
  { id: 'folder-2', title: 'Client Decks' },
  { id: 'folder-3', title: 'Internal' },
  { id: 'folder-4', title: 'Templates' },
  { id: 'folder-5', title: 'Archive' },
]

export function Toolbar({ onSlideClick }) {
  const [expanded, setExpanded] = useState(false)
  const contentRef = useRef(null)
  const toolbarRef = useRef(null)
  const [contentHeight, setContentHeight] = useState(0)

  useEffect(() => {
    if (!contentRef.current) return
    const observer = new ResizeObserver(() => {
      setContentHeight(contentRef.current.scrollHeight)
    })
    observer.observe(contentRef.current)
    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    if (expanded && toolbarRef.current) {
      // Wait a frame so contentHeight has updated
      requestAnimationFrame(() => {
        const scrollParent = toolbarRef.current?.closest('.overflow-y-auto')
        if (!scrollParent) return

        const toolbarTop = toolbarRef.current.offsetTop
        const toolbarHeight = toolbarRef.current.offsetHeight
        const toolbarBottom = toolbarTop + toolbarHeight
        const viewportHeight = scrollParent.clientHeight

        // Chat card is fixed at bottom-8 (32px) - estimate its height at ~120px
        const chatCardClearance = 160 // 32px margin + ~120px card + 8px buffer

        // Ideal: scroll so toolbar bottom is above the chat card
        const idealScroll = toolbarBottom - (viewportHeight - chatCardClearance)

        // But don't push the toolbar top above the visible area
        // Top bar is ~66px (48px height + 18px margin)
        const topBarHeight = 66
        const maxScroll = toolbarTop - topBarHeight

        scrollParent.scrollTo({
          top: Math.max(0, Math.min(idealScroll, maxScroll)),
          behavior: 'smooth',
        })
      })
    }
  }, [expanded, contentHeight])

  return (
    <div
      ref={toolbarRef}
      data-component="Toolbar"
      style={{
        background: '#FAFAFA',
        borderRadius: 6,
        boxShadow: '0px 0px 0px 1px rgba(41, 48, 56, 0.06), 0px 2px 4px 0px rgba(41, 48, 56, 0.03), 0px 6px 12px 0px rgba(41, 48, 56, 0.03)',
        padding: '0 12px',
        cursor: expanded ? 'default' : 'pointer',
      }}
      onClick={!expanded ? () => setExpanded(true) : undefined}
    >
      {/* Templates title bar */}
      <button
        className="toolbar-templates-bar"
        onClick={() => setExpanded(o => !o)}
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 4,
          height: 48,
          background: 'none',
          border: 'none',
          cursor: 'pointer',
          padding: 0,
          width: '100%',
        }}
      >
        <ChevronDown
          style={{
            width: 12,
            height: 12,
            color: '#464646',
            transition: 'transform 0.2s',
            transform: expanded ? 'rotate(0deg)' : 'rotate(-90deg)',
          }}
        />
        <span
          className="font-heading toolbar-templates-label"
          style={{
            fontWeight: 600,
            fontSize: 14,
            lineHeight: '16px',
            color: '#464646',
            transition: 'color 0.5s ease, transform 0.5s ease',
            display: 'inline-block',
          }}
        >
          Templates
        </span>
      </button>

      {/* Collapsible content */}
      <div style={{
        height: expanded ? contentHeight : 0,
        overflow: 'hidden',
        transition: 'height 0.35s cubic-bezier(0.4, 0, 0.2, 1)',
      }}>
        <div ref={contentRef} style={{ paddingBottom: 12 }}>
          {/* Recently used folders */}
          <div style={{ marginBottom: 12, display: 'flex', gap: 8, flexWrap: 'nowrap' }}>
            {recentFolders.map((folder) => (
              <FolderCard key={folder.id} folder={folder} />
            ))}
          </div>

          {/* Slide template grid */}
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, 147px)',
            gap: 8,
          }}>
            {slideTemplates.map((slide) => (
              <SlideCard key={slide.id} slide={slide} onClick={() => onSlideClick?.(slide)} />
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}

function SlideCard({ slide, onClick }) {
  const [hovered, setHovered] = useState(false)

  return (
    <button
      onClick={onClick}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'flex-start',
        padding: '4px 4px 8px',
        gap: 4,
        width: 147,
        background: hovered ? '#F8F8F8' : '#FFFFFF',
        borderRadius: 7,
        border: 'none',
        cursor: 'pointer',
        textAlign: 'left',
        transition: 'background 0.15s ease',
      }}
    >
      {/* Thumbnail */}
      <div style={{
        width: 139,
        height: 78,
        borderRadius: 4,
        border: '1px solid #DFDFDF',
        overflow: 'hidden',
        position: 'relative',
        alignSelf: 'stretch',
      }}>
        <img
          src={slide.thumbnail}
          alt={slide.title}
          style={{
            width: '100%',
            height: '100%',
            objectFit: 'cover',
          }}
        />
      </div>

      {/* Title & Description */}
      <div style={{ display: 'flex', flexDirection: 'column', width: 138 }}>
        <span style={{
          fontFamily: "'Open Sans', sans-serif",
          fontWeight: 600,
          fontSize: 12,
          lineHeight: '16px',
          color: '#464646',
          overflow: 'hidden',
          textOverflow: 'ellipsis',
          whiteSpace: 'nowrap',
        }}>
          {slide.title}
        </span>
        <span style={{
          fontFamily: "'Open Sans', sans-serif",
          fontWeight: 400,
          fontSize: 12,
          lineHeight: '16px',
          color: '#323232',
        }}>
          {slide.description}
        </span>
      </div>
    </button>
  )
}

function FolderCard({ folder }) {
  const [hovered, setHovered] = useState(false)

  return (
    <button
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'flex-start',
        padding: '4px 4px 8px',
        gap: 4,
        width: 147,
        flexShrink: 0,
        borderRadius: 7,
        border: 'none',
        cursor: 'pointer',
        textAlign: 'left',
        background: hovered ? '#F0F0F0' : 'transparent',
        transition: 'background 0.15s ease',
      }}
    >
      {/* Folder thumbnail */}
      <div style={{
        width: 139,
        height: 78,
        borderRadius: 4,
        background: '#F1F1F1',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        alignSelf: 'stretch',
      }}>
        {/* Folder icon */}
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
          <path d="M2 8C2 6.9 2.9 6 4 6H10L12 8H20C21.1 8 22 8.9 22 10V18C22 19.1 21.1 20 20 20H4C2.9 20 2 19.1 2 18V8Z" fill="#898989" />
          <path d="M2 10H22V18C22 19.1 21.1 20 20 20H4C2.9 20 2 19.1 2 18V10Z" fill="#464646" />
        </svg>
      </div>

      {/* Title */}
      <span style={{
        fontFamily: "'Open Sans', sans-serif",
        fontWeight: 600,
        fontSize: 12,
        lineHeight: '16px',
        color: '#464646',
        width: 138,
        overflow: 'hidden',
        textOverflow: 'ellipsis',
        whiteSpace: 'nowrap',
      }}>
        {folder.title}
      </span>
    </button>
  )
}

Toolbar.displayName = 'Toolbar'
