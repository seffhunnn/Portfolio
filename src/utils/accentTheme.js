export const ACCENT_SWATCHES = [
  {
    id: 'electric-yellow',
    label: 'Electric Yellow',
    hex: '#FFD600',
    accent: '#ffdd00',
    rgb: '255, 221, 0',
    hover: '#e6c800',
    levels: ['#3d2800', '#7a5200', '#c28000', '#ffdd00'],
    chartLine: '#c28000',
    chartDotFill: '#3d2800',
  },
  {
    id: 'golden-yellow',
    label: 'Golden Yellow',
    hex: '#FFC400',
    accent: '#FFC400',
    rgb: '255, 196, 0',
    hover: '#E6B000',
    levels: ['#3D2E00', '#7A5E00', '#C29500', '#FFC400'],
    chartLine: '#FFC400',
    chartDotFill: '#3D2E00',
  },
  {
    id: 'amber-gold',
    label: 'Amber Gold',
    hex: '#FFB300',
    accent: '#FFB300',
    rgb: '255, 179, 0',
    hover: '#E6A100',
    levels: ['#3D2A00', '#7A5500', '#C28800', '#FFB300'],
    chartLine: '#FFB300',
    chartDotFill: '#3D2A00',
  },
  {
    id: 'champagne-gold',
    label: 'Champagne Gold',
    hex: '#E6C875',
    accent: '#E6C875',
    rgb: '230, 200, 117',
    hover: '#D4B45E',
    levels: ['#382F19', '#6F5E34', '#AD9454', '#E6C875'],
    chartLine: '#E6C875',
    chartDotFill: '#382F19',
  },
  {
    id: 'lemon-yellow',
    label: 'Lemon Yellow',
    hex: '#FFF176',
    accent: '#FFF176',
    rgb: '255, 241, 118',
    hover: '#F2E15A',
    levels: ['#3D3919', '#7A7335', '#BFB456', '#FFF176'],
    chartLine: '#FFF176',
    chartDotFill: '#3D3919',
  },
]

export const DEFAULT_ACCENT = '#FFD600'
const STORAGE_KEY = 'portfolio_accent_color'

function findSwatch(hex) {
  if (typeof hex !== 'string') return ACCENT_SWATCHES[0]
  const normalized = hex.trim().toLowerCase()
  if (normalized === '#ffdd00') return ACCENT_SWATCHES[0]
  return ACCENT_SWATCHES.find((s) => s.hex.toLowerCase() === normalized) || ACCENT_SWATCHES[0]
}

export function applyAccentTheme(hex) {
  const swatch = findSwatch(hex)
  if (typeof document === 'undefined') return swatch.hex

  const root = document.documentElement.style
  const [l1, l2, l3, l4] = swatch.levels

  root.setProperty('--accent', swatch.accent)
  root.setProperty('--accent-rgb', swatch.rgb)
  root.setProperty('--accent-hover', swatch.hover)
  root.setProperty('--heatmap-l1', l1)
  root.setProperty('--heatmap-l2', l2)
  root.setProperty('--heatmap-l3', l3)
  root.setProperty('--heatmap-l4', l4)
  root.setProperty('--heatmap-b1', 'rgba(0, 0, 0, 0.2)')
  root.setProperty('--heatmap-b2', 'rgba(0, 0, 0, 0.15)')
  root.setProperty('--heatmap-b3', 'rgba(0, 0, 0, 0.15)')
  root.setProperty('--heatmap-b4', 'rgba(0, 0, 0, 0.15)')
  root.setProperty('--chart-line', swatch.chartLine)
  root.setProperty('--chart-dot-fill', swatch.chartDotFill)

  return swatch.hex
}

export function getSavedAccent() {
  try {
    return findSwatch(localStorage.getItem(STORAGE_KEY)).hex
  } catch {
    return DEFAULT_ACCENT
  }
}

export function setSavedAccent(hex) {
  const validHex = applyAccentTheme(hex)
  try {
    localStorage.setItem(STORAGE_KEY, validHex)
  } catch {
    // ignore storage errors
  }
  return validHex
}
