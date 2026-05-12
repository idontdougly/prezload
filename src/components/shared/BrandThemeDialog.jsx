import { useState, useEffect, useRef, useMemo, useCallback } from 'react'
import { motion } from 'framer-motion'
import { X } from 'lucide-react'

function ScanThinkingIcon() {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 19.37 36" style={{ width: 8, height: 14, flexShrink: 0, overflow: 'visible', color: '#323232' }}>
      <style dangerouslySetInnerHTML={{ __html: `.bso{animation:bso 1.5s cubic-bezier(.4,0,.2,1) infinite;transform-origin:9.685px 18px}.bsos{animation:bso 1.5s cubic-bezier(.6,0,.2,1) infinite;transform-origin:9.685px 18px}.bss{fill:currentColor;animation:bsss 1.5s cubic-bezier(.4,0,.2,1) infinite}.bsl{fill:currentColor;animation:bsls 1.5s cubic-bezier(.4,0,.2,1) infinite}@keyframes bso{0%{transform:rotate(0)}75%,100%{transform:rotate(180deg)}}@keyframes bsss{0%{transform:rotate(0)}75%,100%{transform:rotate(360deg)}}@keyframes bsls{0%{transform:rotate(0)}75%,100%{transform:rotate(180deg)}}` }} />
      <g className="bsos"><path className="bss" style={{ transformOrigin: '14.87px 24.81px' }} d="M13.76,21.64c-1.37,1.37-2.23,3.27-2.23,5.37v1.58h7.61v-9.16c-2.1,0-4,.85-5.38,2.22Z"/></g>
      <g className="bso"><path className="bsl" style={{ transformOrigin: '15.32px 8.29px' }} d="M11.5.21v8.73c0,4.21,3.42,7.62,7.64,7.62V7.83c0-4.21-3.42-7.62-7.64-7.62Z"/></g>
      <g className="bsos"><path className="bss" style={{ transformOrigin: '4.5px 11.17px' }} d="M5.62,14.34c1.37-1.37,2.23-3.27,2.23-5.37v-1.58H.24v9.16c2.1,0,4-.85,5.38-2.22Z"/></g>
      <g className="bso"><path className="bsl" style={{ transformOrigin: '4.05px 27.7px' }} d="M7.87,35.77v-8.73c0-4.21-3.42-7.62-7.64-7.62v8.73c0,4.21,3.42,7.62,7.64,7.62Z"/></g>
    </svg>
  )
}
import { THEMES } from './ThemeDrawer'
import { useBrandSettings, resolvePalette } from '../../hooks/useBrandSettings'
import { generateBrandPalette, isInitialized } from '../../services/gemini'
import { PRESET_PALETTES, PALETTE_ROLES, getPresetById } from '../../data/palettes'
import { MinimalistSlide, ProfessionalSlide, ColourfulSlide } from './TemplatePreview'
import { CheckIcon } from '../icons/CheckIcon'

const SHADOW_300 = '0 0 0 1px rgba(41,48,56,0.02), 0 4px 8px rgba(41,48,56,0.05), 0 12px 24px rgba(41,48,56,0.05)'
const SCAN_MS = 3000

const FONT_STACKS = {
  sans:  'Garant, "Google Sans", "Plus Jakarta Sans", sans-serif',
  serif: '"Times New Roman", Georgia, serif',
}

const THEME_SLIDES = {
  minimalist:   MinimalistSlide,
  colourful:    ColourfulSlide,
  professional: ProfessionalSlide,
}

// Placeholder swatches shown on the brand card before a scan completes
const BRAND_PLACEHOLDER = {
  primary:   '#C8C8C8',
  secondary: '#B4B4B4',
  highlight: '#D4D4D4',
  dark:      '#9C9C9C',
  light:     '#E4E4E4',
}

function StarsIcon() {
  return (
    <svg width="12" height="12" viewBox="0 0 12 12" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M4 4C4.26522 4 4.51949 4.10543 4.70703 4.29297C4.87117 4.45711 4.97243 4.67237 4.99512 4.90137L5.00977 5.19727C5.05515 5.65526 5.25765 6.08578 5.58594 6.41406C5.91422 6.74235 6.34474 6.94485 6.80273 6.99023L7.09863 7.00488C7.32763 7.02757 7.54289 7.12883 7.70703 7.29297C7.89457 7.48051 8 7.73478 8 8C8 8.26522 7.89457 8.51949 7.70703 8.70703C7.54289 8.87117 7.32763 8.97243 7.09863 8.99512L6.80273 9.00977C6.34474 9.05515 5.91422 9.25765 5.58594 9.58594C5.25765 9.91422 5.05515 10.3447 5.00977 10.8027L4.99512 11.0986C4.97243 11.3276 4.87117 11.5429 4.70703 11.707C4.51949 11.8946 4.26522 12 4 12C3.73478 12 3.48051 11.8946 3.29297 11.707C3.12883 11.5429 3.02757 11.3276 3.00488 11.0986L2.99023 10.8027C2.94485 10.3447 2.74235 9.91422 2.41406 9.58594C2.08578 9.25765 1.65526 9.05515 1.19727 9.00977L0.901367 8.99512C0.672368 8.97243 0.457112 8.87117 0.292969 8.70703C0.105432 8.51949 0 8.26522 0 8C0 7.73478 0.105432 7.48051 0.292969 7.29297C0.457112 7.12883 0.672368 7.02757 0.901367 7.00488L1.19727 6.99023C1.65526 6.94485 2.08578 6.74235 2.41406 6.41406C2.74235 6.08578 2.94485 5.65526 2.99023 5.19727L3.00488 4.90137C3.02757 4.67237 3.12883 4.45711 3.29297 4.29297C3.48051 4.10543 3.73478 4 4 4ZM9.5 0C9.66576 0 9.82517 0.065407 9.94238 0.182617C10.0596 0.299827 10.125 0.45924 10.125 0.625C10.1255 0.956358 10.2579 1.27351 10.4922 1.50781C10.7265 1.74212 11.0436 1.87447 11.375 1.875C11.5408 1.875 11.7002 1.94041 11.8174 2.05762C11.9346 2.17483 12 2.33424 12 2.5C12 2.66576 11.9346 2.82517 11.8174 2.94238C11.7002 3.05959 11.5408 3.125 11.375 3.125C11.0436 3.12553 10.7265 3.25788 10.4922 3.49219C10.2579 3.72649 10.1255 4.04364 10.125 4.375C10.125 4.54076 10.0596 4.70017 9.94238 4.81738C9.82517 4.93459 9.66576 5 9.5 5C9.33424 5 9.17483 4.93459 9.05762 4.81738C8.94041 4.70017 8.875 4.54076 8.875 4.375C8.87447 4.04364 8.74212 3.72649 8.50781 3.49219C8.27351 3.25788 7.95636 3.12553 7.625 3.125C7.45924 3.125 7.29983 3.05959 7.18262 2.94238C7.06541 2.82517 7 2.66576 7 2.5C7 2.33424 7.06541 2.17483 7.18262 2.05762C7.29983 1.94041 7.45924 1.875 7.625 1.875C7.95636 1.87447 8.27351 1.74212 8.50781 1.50781C8.74212 1.27351 8.87447 0.956358 8.875 0.625C8.875 0.45924 8.94041 0.299827 9.05762 0.182617C9.17483 0.065407 9.33424 0 9.5 0Z" fill="#464646"/>
    </svg>
  )
}

// ── Primitives ────────────────────────────────────────────────────────────────

function SectionLabel({ children, style }) {
  return (
    <span style={{
      fontSize: 16, fontWeight: 700, color: '#1a1a1a',
      fontFamily: 'Garant, "Google Sans", "Plus Jakarta Sans", sans-serif',
      display: 'block', marginBottom: 12, ...style,
    }}>
      {children}
    </span>
  )
}

function Radio({ checked }) {
  return (
    <div style={{
      width: 14, height: 14, borderRadius: 7, flexShrink: 0,
      background: checked ? '#3355F5' : 'white',
      border: checked ? 'none' : '1.5px solid #A0A0A0',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      boxSizing: 'border-box',
    }}>
      {checked && <CheckIcon size={8} color="white" />}
    </div>
  )
}

// ── Color strip ───────────────────────────────────────────────────────────────

function ColorStrip({ palette, animate }) {
  const inner = (
    <div style={{ position: 'relative', display: 'flex', width: '100%', aspectRatio: '5 / 1', borderRadius: 8, overflow: 'hidden' }}>
      {PALETTE_ROLES.map(role => (
        <div key={role.key} style={{ flex: 1, background: palette?.[role.key] || '#E4E4E4' }} />
      ))}
      <div style={{ position: 'absolute', inset: 0, borderRadius: 8, border: '1px solid rgba(0,0,0,0.13)', pointerEvents: 'none' }} />
    </div>
  )
  if (animate) {
    return (
      <motion.div animate={{ opacity: [0.4, 0.75, 0.4] }} transition={{ repeat: Infinity, duration: 1.4, ease: 'easeInOut' }}>
        {inner}
      </motion.div>
    )
  }
  return inner
}

// ── Preset palette card ───────────────────────────────────────────────────────

function PresetCard({ palette, isSelected, onSelect }) {
  return (
    <button
      type="button"
      onClick={onSelect}
      aria-pressed={isSelected}
      style={{
        borderRadius: 10, padding: 12, cursor: 'pointer',
        border: isSelected ? '1px solid rgba(0,0,0,0.13)' : '1px solid transparent',
        background: isSelected ? 'white' : 'transparent',
        boxShadow: isSelected ? SHADOW_300 : 'none',
        transition: 'box-shadow 0.15s ease, border-color 0.15s ease, background 0.15s ease',
        boxSizing: 'border-box', textAlign: 'left', fontFamily: 'inherit',
        display: 'flex', flexDirection: 'column', gap: 10,
        alignSelf: 'start',
      }}
    >
      <ColorStrip palette={palette} />
      <div style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '0 2px' }}>
        <Radio checked={isSelected} />
        <span style={{ fontSize: 13, fontWeight: 600, color: '#1a1a1a', fontFamily: FONT_STACKS.sans }}>{palette.name}</span>
      </div>
    </button>
  )
}

// ── Brand color card — always a structural peer of PresetCard ─────────────────

function BrandColorCard({ scanState, scannedPalette, isSelected, onSelect }) {
  const isSelectable = scanState === 'ready'
  const isScanning = scanState === 'scanning'

  // Show real palette only when there's one and we're not actively scanning
  const displayPalette = scannedPalette && scanState !== 'scanning' && scanState !== 'changing' ? scannedPalette : BRAND_PLACEHOLDER

  return (
    <button
      type="button"
      onClick={isSelectable ? onSelect : undefined}
      style={{
        borderRadius: 10, padding: 16,
        cursor: isSelectable ? 'pointer' : 'default',
        border: isSelected ? '1px solid rgba(0,0,0,0.13)' : '1px solid transparent',
        background: isSelected ? 'white' : 'transparent',
        boxShadow: isSelected ? SHADOW_300 : 'none',
        transition: 'box-shadow 0.15s ease, border-color 0.15s ease, background 0.15s ease',
        boxSizing: 'border-box', textAlign: 'left', fontFamily: 'inherit',
        display: 'flex', flexDirection: 'column', gap: 10,
        alignSelf: 'start',
      }}
    >
      <ColorStrip palette={displayPalette} animate={isScanning} />
      <div style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '0 2px', opacity: isSelectable ? 1 : 0.45, transition: 'opacity 0.2s' }}>
        <Radio checked={isSelected && isSelectable} />
        <span style={{ fontSize: 13, fontWeight: 600, color: '#1a1a1a', fontFamily: FONT_STACKS.sans }}>Brand colors</span>
      </div>
    </button>
  )
}

// ── Brand side panel — state-aware, spans 2 grid columns ─────────────────────

function BrandSidePanel({ scanState, scannedDomain, urlInput, onUrlChange, onScan, onChange, onCancelChange }) {
  const inputStyle = {
    flex: 1, height: 32, border: '1px solid #898989', borderRadius: 6,
    padding: '0 12px', fontSize: 14, outline: 'none',
    fontFamily: "'Open Sans', sans-serif", color: '#293038',
    background: '#FFFFFF', boxSizing: 'border-box',
    transition: 'border 0.15s', minWidth: 0,
  }

  const scanBtnStyle = (label) => ({
    height: 32, padding: '0 12px', borderRadius: 6, border: 'none', flexShrink: 0,
    background: 'rgba(50, 50, 50, 0.13)', color: '#464646',
    fontSize: 14, fontWeight: 600,
    cursor: urlInput.trim() ? 'pointer' : 'default',
    fontFamily: "'Open Sans', sans-serif",
    display: 'flex', alignItems: 'center', gap: 6, justifyContent: 'center',
    opacity: !urlInput.trim() ? 0.45 : 1, transition: 'opacity 0.15s',
  })

  const changeLinkStyle = {
    display: 'flex', flexDirection: 'row', justifyContent: 'center', alignItems: 'center',
    padding: '0px 12px', gap: 8, height: 32, borderRadius: 6,
    fontFamily: "'Open Sans', sans-serif", fontWeight: 600, fontSize: 14, lineHeight: '20px',
    color: '#464646', background: 'none', border: 'none',
    cursor: 'pointer', flexShrink: 0,
  }

  const urlRow = (buttonLabel) => (
    <div style={{ display: 'flex', gap: 6 }}>
      <input
        value={urlInput}
        onChange={e => onUrlChange(e.target.value)}
        onKeyDown={e => e.key === 'Enter' && urlInput.trim() && onScan()}
        placeholder="yourcompany.com"
        style={inputStyle}
        onFocus={e => { e.target.style.border = '2px solid #6F81F1'; e.target.style.borderRadius = '5px' }}
        onBlur={e => { e.target.style.border = '1px solid #898989'; e.target.style.borderRadius = '6px' }}
      />
      <button
        onClick={() => urlInput.trim() && onScan()}
        style={scanBtnStyle(buttonLabel)}
      >
        <StarsIcon />
        {buttonLabel}
      </button>
    </div>
  )

  let content
  if (scanState === 'idle') {
    content = (
      <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
        {urlRow('Scan')}
      </div>
    )
  } else if (scanState === 'scanning') {
    content = (
      <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 7, flexWrap: 'wrap' }}>
          <ScanThinkingIcon />
          <motion.span
            animate={{ opacity: [0.4, 0.75, 0.4] }}
            transition={{ repeat: Infinity, duration: 1.4, ease: 'easeInOut' }}
            style={{ fontSize: 14, fontWeight: 600, color: '#1a1a1a', fontFamily: "'Open Sans', sans-serif", marginLeft: 4 }}
          >
            Scanning {scannedDomain}
          </motion.span>
          <button onClick={onChange} style={{ ...changeLinkStyle, marginLeft: 8 }}>
            <svg width="12" height="12" viewBox="0 0 12 12" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M10.2432 3.16992L7.41406 5.99902L10.2451 8.83008L8.83105 10.2441L6 7.41406L3.16992 10.2432L1.75586 8.8291L4.58594 5.99902L1.75586 3.16992L3.16992 1.75586L6 4.58496L8.8291 1.75586L10.2432 3.16992Z" fill="#464646"/></svg>
            Cancel
          </button>
        </div>
        <div style={{ height: 1, background: 'rgba(0,0,0,0.08)' }} />
        <div style={{ display: 'flex', alignItems: 'flex-start', gap: 8 }}>
          <svg width="12" height="12" viewBox="0 0 12 12" fill="none" xmlns="http://www.w3.org/2000/svg" style={{ flexShrink: 0, marginTop: 4 }}><path d="M6 0C9.31371 0 12 2.68629 12 6C12 9.31371 9.31371 12 6 12C2.68629 12 0 9.31371 0 6C0 2.68629 2.68629 0 6 0ZM5 5V10H7V5H5ZM5 2V4H7V2H5Z" fill="#737373"/></svg>
          <span style={{ fontFamily: "'Open Sans', sans-serif", fontWeight: 400, fontSize: 14, lineHeight: '20px', color: '#464646' }}>
            Keep working - we'll apply the colors to your final document.
          </span>
        </div>
      </div>
    )
  } else if (scanState === 'ready') {
    content = (
      <div style={{ display: 'flex', alignItems: 'center', gap: 7 }}>
        <span style={{ fontSize: 14, fontWeight: 600, color: '#323232', fontFamily: "'Open Sans', sans-serif" }}>
          Generated from: {scannedDomain}
        </span>
        <button onClick={onChange} style={{ ...changeLinkStyle, marginLeft: 8 }}>
          <svg width="12" height="12" viewBox="0 0 12 12" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M5 8.5H2.88184C3.61465 9.41332 4.73787 9.99991 6 10C7.63386 9.99988 9.03733 9.01922 9.6582 7.61523L11.6748 7.94629C10.8663 10.3042 8.63202 11.9999 6 12C4.20718 11.9999 2.59908 11.2126 1.5 9.96582V12H0V7H5V8.5ZM12 5H7V3.5H9.11719C8.38454 2.58673 7.262 2.00009 6 2C4.36628 2.00012 2.96177 2.97998 2.34082 4.38379L0.324219 4.05273C1.13289 1.69512 3.36816 0.000127694 6 0C7.79296 8.70296e-05 9.40116 0.787133 10.5 2.03418V0H12V5Z" fill="#464646"/></svg>
          Change
        </button>
      </div>
    )
  } else if (scanState === 'changing') {
    content = (
      <div style={{ display: 'flex', gap: 6 }}>
        <input
          value={urlInput}
          onChange={e => onUrlChange(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && urlInput.trim() && onScan()}
          placeholder="yourcompany.com"
          style={inputStyle}
          onFocus={e => { e.target.style.border = '2px solid #6F81F1'; e.target.style.borderRadius = '5px' }}
          onBlur={e => { e.target.style.border = '1px solid #898989'; e.target.style.borderRadius = '6px' }}
        />
        <button onClick={() => urlInput.trim() && onScan()} style={scanBtnStyle('Scan')}>
          <StarsIcon />
          Scan
        </button>
        <button onClick={onCancelChange} style={changeLinkStyle}>
          Cancel
        </button>
      </div>
    )
  } else if (scanState === 'failed') {
    content = (
      <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
        {urlRow('Scan')}
        <span style={{ fontSize: 14, color: '#C0392B', fontFamily: "'Open Sans', sans-serif", lineHeight: 1.4 }}>
          Couldn't find colors on {scannedDomain}
        </span>
      </div>
    )
  }

  return (
    <div style={{ gridColumn: 'span 2', display: 'flex', flexDirection: 'column', justifyContent: 'center', gap: 8, padding: '10px 10px 10px 10px' }}>
      <div>
        <span style={{ fontSize: 16, fontWeight: 700, color: '#1a1a1a', fontFamily: FONT_STACKS.sans, display: 'block', marginBottom: 3 }}>
          Use your brand colors
        </span>
        <span style={{ fontSize: 14, color: '#464646', fontFamily: "'Open Sans', sans-serif", lineHeight: 1.5, display: 'block', marginTop: -4 }}>
          Generate a color palette from a URL.
        </span>
      </div>
      {content}
    </div>
  )
}

// ── Font toggle + example ─────────────────────────────────────────────────────

function FontCard({ id, label, font, subtitle, description, isSelected, onSelect }) {
  return (
    <button
      type="button"
      onClick={onSelect}
      aria-pressed={isSelected}
      style={{
        borderRadius: 10, padding: 12, cursor: 'pointer',
        border: isSelected ? '1px solid rgba(0,0,0,0.13)' : '1px solid transparent',
        background: isSelected ? 'white' : 'transparent',
        boxShadow: isSelected ? SHADOW_300 : 'none',
        transition: 'box-shadow 0.15s ease, border-color 0.15s ease, background 0.15s ease',
        boxSizing: 'border-box', textAlign: 'left', fontFamily: 'inherit',
        display: 'flex', flexDirection: 'column', gap: 10,
      }}
    >
      <div style={{
        borderRadius: 8, padding: '14px 16px',
        background: 'rgba(0,0,0,0.04)',
        display: 'flex', flexDirection: 'column', gap: 4,
        flexGrow: 1,
      }}>
        <span style={{ fontSize: 24, fontWeight: 700, color: '#1a1a1a', fontFamily: font, lineHeight: 1.3 }}>
          {label}
        </span>
        <span style={{ fontSize: 16, fontWeight: 600, color: '#595959', fontFamily: font, lineHeight: 1.4 }}>
          {subtitle}
        </span>
        <span style={{ fontSize: 12, color: '#888', fontFamily: font, lineHeight: 1.55 }}>
          {description}
        </span>
      </div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '0 2px' }}>
        <Radio checked={isSelected} />
        <span style={{ fontSize: 13, fontWeight: 600, color: '#1a1a1a', fontFamily: FONT_STACKS.sans }}>{label}</span>
      </div>
    </button>
  )
}

// ── Theme card ────────────────────────────────────────────────────────────────

function ThemeCard({ theme, isSelected, onSelect, activePalette, fontFamily }) {
  const SlideComponent = THEME_SLIDES[theme.id]
  return (
    <button
      type="button"
      onClick={onSelect}
      aria-pressed={isSelected}
      aria-label={theme.name}
      style={{
        borderRadius: 10, padding: 12, cursor: 'pointer',
        background: isSelected ? 'white' : 'transparent',
        border: isSelected ? '1px solid rgba(0,0,0,0.13)' : '1px solid transparent',
        boxShadow: isSelected ? SHADOW_300 : 'none',
        transition: 'box-shadow 0.15s ease, border-color 0.15s ease, background 0.15s ease',
        boxSizing: 'border-box', textAlign: 'left', fontFamily: 'inherit',
        display: 'flex', flexDirection: 'column', gap: 8,
      }}
    >
      <div style={{ borderRadius: 6, overflow: 'hidden', background: '#e0e0e0', position: 'relative' }}>
        {SlideComponent
          ? <SlideComponent palette={activePalette} fontFamily={fontFamily} />
          : <div style={{ width: '100%', aspectRatio: '16/9', background: '#e8e8e8' }} />
        }
        <div style={{ position: 'absolute', inset: 0, borderRadius: 6, border: '1px solid rgba(0,0,0,0.1)', pointerEvents: 'none' }} />
      </div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
        <Radio checked={isSelected} />
        <span style={{ fontSize: 13, fontWeight: 600, color: '#323232', fontFamily: FONT_STACKS.sans }}>{theme.name}</span>
      </div>
    </button>
  )
}

// ── BrandThemeDialog ──────────────────────────────────────────────────────────

export function BrandThemeDialog({ selectedTheme, onSelect, onClose, initialState = null }) {
  const { settings, update } = useBrandSettings()
  const { paletteId, brandUrl, brandPalette, font } = settings

  const [scanState, setScanState] = useState(() => {
    if (initialState === 'failed') return 'failed'
    if (initialState === 'no-url' || initialState === 'work-email') return 'idle'
    return brandPalette && brandUrl ? 'ready' : 'idle'
  })
  const [urlInput, setUrlInput] = useState(() => {
    if (initialState === 'work-email' || initialState === 'failed') return 'yourcompany.com'
    if (initialState === 'no-url') return ''
    return brandUrl || ''
  })
  const [scannedPalette, setScannedPalette] = useState(() => {
    if (initialState) return null
    return brandPalette || null
  })
  const [scannedDomain, setScannedDomain] = useState(() => {
    if (initialState === 'failed') return 'yourcompany.com'
    if (initialState === 'work-email' || initialState === 'no-url') return ''
    return brandUrl || ''
  })
  const [preChangeSnapshot, setPreChangeSnapshot] = useState(null)
  const timerRef = useRef(null)
  const abortRef = useRef(false)
  const fontFamily = FONT_STACKS[font] || FONT_STACKS.sans

  const activePalette = useMemo(() => {
    if (paletteId === 'brand' && scannedPalette) return scannedPalette
    return getPresetById(paletteId)
  }, [paletteId, scannedPalette])

  const scan = useCallback(async (url) => {
    const domain = (url || '').replace(/^https?:\/\//, '').replace(/^www\./, '').split('/')[0].trim().toLowerCase()
    if (!domain) return
    clearTimeout(timerRef.current)
    abortRef.current = false
    setScannedDomain(domain)
    setScannedPalette(null)
    setPreChangeSnapshot(null)
    setScanState('scanning')
    update({ paletteId: 'brand' })

    try {
      let palette
      if (isInitialized()) {
        const raw = await generateBrandPalette(domain)
        if (raw) palette = { id: 'brand', name: 'Brand', ...raw }
      } else {
        // No API key — use mock lookup with a delay so scanning state is visible
        await new Promise(resolve => { timerRef.current = setTimeout(resolve, SCAN_MS) })
        palette = resolvePalette(domain)
      }

      if (abortRef.current) return

      if (palette) {
        setScannedPalette(palette)
        setScanState('ready')
        update({ paletteId: 'brand', brandUrl: domain, brandPalette: palette })
      } else {
        setScanState('failed')
        update({ paletteId: 'monochrome' })
      }
    } catch {
      if (!abortRef.current) {
        setScanState('failed')
        update({ paletteId: 'monochrome' })
      }
    }
  }, [update])

  useEffect(() => () => {
    clearTimeout(timerRef.current)
    abortRef.current = true
  }, [])

  useEffect(() => {
    if (initialState === 'work-email') {
      scan('yourcompany.com')
    } else if (initialState === 'no-url' || initialState === 'failed') {
      update({ paletteId: 'monochrome' })
    } else if (brandUrl) {
      update({ paletteId: 'brand' })
    }
  }, []) // eslint-disable-line

  const handleChange = () => {
    clearTimeout(timerRef.current)
    abortRef.current = true
    setPreChangeSnapshot({ scanState, scannedPalette, scannedDomain, urlInput, paletteId })
    setUrlInput('')
    update({ paletteId: 'monochrome' })
    setScanState('changing')
  }

  const handleCancelChange = () => {
    if (!preChangeSnapshot) return
    const { scannedPalette: prevPalette, scannedDomain: prevDomain, urlInput: prevUrl, paletteId: prevPaletteId } = preChangeSnapshot
    setScanState(prevPalette ? 'ready' : 'idle')
    setScannedPalette(prevPalette)
    setScannedDomain(prevDomain)
    setUrlInput(prevUrl)
    update({ paletteId: prevPaletteId })
    setPreChangeSnapshot(null)
  }

  return (
    <div
      style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.45)', zIndex: 200, display: 'flex', alignItems: 'center', justifyContent: 'center' }}
      onClick={onClose}
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.96, y: 8 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.97, y: 4, transition: { duration: 0.12, ease: 'easeIn' } }}
        transition={{ type: 'spring', stiffness: 340, damping: 26 }}
        onClick={e => e.stopPropagation()}
        style={{
          background: 'white', borderRadius: 20, width: 720, maxHeight: '88vh',
          overflow: 'hidden', display: 'flex', flexDirection: 'column',
          boxShadow: '0 24px 80px rgba(0,0,0,0.18)',
        }}
      >
        {/* ── Header ── */}
        <div style={{ height: 52, padding: '0 16px 0 24px', borderBottom: '1px solid #f0f0f0', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexShrink: 0 }}>
          <span style={{ fontSize: 18, fontWeight: 700, color: '#1a1a1a', fontFamily: 'Garant, "Google Sans", "Plus Jakarta Sans", sans-serif' }}>
            Brand &amp; Theme
          </span>
          <button
            onClick={onClose}
            style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', width: 30, height: 30, borderRadius: 8, border: 'none', background: 'none', cursor: 'pointer', color: '#888' }}
            onMouseEnter={e => (e.currentTarget.style.background = '#F1F1F1')}
            onMouseLeave={e => (e.currentTarget.style.background = 'none')}
          >
            <X size={16} />
          </button>
        </div>

        {/* ── Body ── */}
        <div style={{ overflow: 'auto', padding: '20px 24px', display: 'flex', flexDirection: 'column', gap: 28 }}>

          {/* ── Theme section ── */}
          <div>
            <SectionLabel>Theme</SectionLabel>
            <div style={{ background: '#F1F1F1', borderRadius: 16, padding: 16, display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 6 }}>
              {THEMES.map(theme => (
                <ThemeCard
                  key={theme.id}
                  theme={theme}
                  isSelected={selectedTheme === theme.id}
                  onSelect={() => onSelect(theme.id)}
                  activePalette={activePalette}
                  fontFamily={fontFamily}
                />
              ))}
            </div>
          </div>

          {/* ── Colors section ── */}
          <div>
            <SectionLabel>Colors</SectionLabel>
            <div style={{ background: '#F1F1F1', borderRadius: 16, padding: 16, display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', columnGap: 6, rowGap: 0 }}>
              {PRESET_PALETTES.map(p => (
                <PresetCard
                  key={p.id}
                  palette={p}
                  isSelected={paletteId === p.id}
                  onSelect={() => update({ paletteId: p.id })}
                />
              ))}
              <div style={{ gridColumn: '1 / -1', height: 1, background: 'rgba(0,0,0,0.08)', margin: '16px 0' }} />
              <BrandColorCard
                scanState={scanState}
                scannedPalette={scannedPalette}
                isSelected={paletteId === 'brand'}
                onSelect={() => update({ paletteId: 'brand' })}
              />
              <BrandSidePanel
                scanState={scanState}
                scannedDomain={scannedDomain}
                urlInput={urlInput}
                onUrlChange={setUrlInput}
                onScan={() => scan(urlInput)}
                onChange={handleChange}
                onCancelChange={handleCancelChange}
              />
            </div>
          </div>

          {/* ── Text style section ── */}
          <div>
            <SectionLabel>Text style</SectionLabel>
            <div style={{ background: '#F1F1F1', borderRadius: 16, padding: 16, display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6 }}>
              {[
                { id: 'sans',  label: 'Sans-serif',  font: FONT_STACKS.sans,  subtitle: 'Clean and modern', description: 'Geometric letterforms with even stroke widths. Optimised for clarity on screens and in digital documents.' },
                { id: 'serif', label: 'Serif', font: FONT_STACKS.serif, subtitle: 'Classic and refined',   description: 'Traditional letterforms with fine finishing strokes. Conveys authority and formality in print and formal documents.' },
              ].map(opt => (
                <FontCard
                  key={opt.id}
                  id={opt.id}
                  label={opt.label}
                  font={opt.font}
                  subtitle={opt.subtitle}
                  description={opt.description}
                  isSelected={font === opt.id}
                  onSelect={() => update({ font: opt.id })}
                />
              ))}
            </div>
          </div>

        </div>

        {/* ── Footer ── */}
        <div style={{ height: 60, padding: '0 24px', borderTop: '1px solid #f0f0f0', display: 'flex', alignItems: 'center', justifyContent: 'flex-end', flexShrink: 0 }}>
          <button
            onClick={onClose}
            style={{ height: 32, padding: '0 16px', borderRadius: 6, border: 'none', background: '#4A61ED', color: '#FFFFFF', fontSize: 14, fontWeight: 600, cursor: 'pointer', fontFamily: "'Open Sans', sans-serif", display: 'flex', alignItems: 'center', justifyContent: 'center' }}
            onMouseEnter={e => (e.currentTarget.style.background = '#3D52D6')}
            onMouseLeave={e => (e.currentTarget.style.background = '#4A61ED')}
          >
            Done
          </button>
        </div>
      </motion.div>
    </div>
  )
}

export default BrandThemeDialog
