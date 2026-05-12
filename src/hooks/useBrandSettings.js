import { useState, useEffect } from 'react'

const BRAND_KEY = 'templafy_brand'
const SCHEMA_VERSION = 3

// Faked brand palettes keyed by domain (5-role model).
const BRAND_PALETTES = {
  'yourcompany.com': { primary: '#2D5BE3', secondary: '#1E3FA8', highlight: '#5C7EFF', dark: '#0A1628', light: '#EEF2FF' },
  'anthropic.com':   { primary: '#D97706', secondary: '#B45309', highlight: '#F59E0B', dark: '#1C1917', light: '#FEF3C7' },
  'stripe.com':      { primary: '#635BFF', secondary: '#4F46E5', highlight: '#06B6D4', dark: '#0A2540', light: '#F6F9FC' },
  'linear.app':      { primary: '#5E6AD2', secondary: '#4855BC', highlight: '#8B5CF6', dark: '#16191D', light: '#ECEDF8' },
  'notion.so':       { primary: '#191919', secondary: '#454545', highlight: '#0F7B6C', dark: '#0D0D0D', light: '#F7F6F3' },
}

export function resolvePalette(domain) {
  const d = domain?.toLowerCase().replace(/^www\./, '').split('/')[0].trim()
  const base = BRAND_PALETTES[d]
  if (!base) return null
  return { id: 'brand', name: 'Brand', ...base }
}

const defaults = () => ({
  v: SCHEMA_VERSION,
  paletteId: 'monochrome',
  brandUrl: '',
  brandPalette: null,
  font: 'sans',
})

export function useBrandSettings() {
  const [settings, setSettings] = useState(() => {
    try {
      const raw = localStorage.getItem(BRAND_KEY)
      if (raw) {
        const parsed = JSON.parse(raw)
        if (parsed.v === SCHEMA_VERSION) return { ...defaults(), ...parsed }
      }
    } catch {}
    return defaults()
  })

  useEffect(() => {
    try { localStorage.setItem(BRAND_KEY, JSON.stringify(settings)) } catch {}
  }, [settings])

  const update = (patch) => setSettings(prev => ({ ...prev, ...patch }))

  return { settings, update }
}
