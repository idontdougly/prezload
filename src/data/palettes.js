// NOTE: In production, the full PowerPoint theme structure (Accent 1–6, Dark 1–2,
// Light 1–2, hyperlink states, tints/shades) would be derived from these 5 visible roles.
// The prototype only renders the 5 visible roles.

export const PALETTE_ROLES = [
  { key: 'primary',   label: 'Primary'   },
  { key: 'secondary', label: 'Secondary' },
  { key: 'highlight', label: 'Highlight' },
  { key: 'dark',      label: 'Dark'      },
  { key: 'light',     label: 'Light'     },
]

export const PRESET_PALETTES = [
  {
    id: 'monochrome',
    name: 'Neutral',
    primary:   '#1a1a1a',
    secondary: '#525252',
    highlight: '#a3a3a3',
    dark:      '#0a0a0a',
    light:     '#fafafa',
  },
  {
    id: 'colourful',
    name: 'Colorful',
    primary:   '#2563eb',
    secondary: '#db2777',
    highlight: '#facc15',
    dark:      '#0f172a',
    light:     '#fef9f5',
  },
  {
    id: 'natural',
    name: 'Earth tones',
    primary:   '#9a6b3f',
    secondary: '#6b7d4a',
    highlight: '#d4a017',
    dark:      '#3d2c1e',
    light:     '#f7f1e6',
  },
]

export function getPresetById(id) {
  return PRESET_PALETTES.find(p => p.id === id) || PRESET_PALETTES[0]
}
