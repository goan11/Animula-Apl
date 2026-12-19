const clamp = (n, a, b) => Math.min(b, Math.max(a, n))

export function hexToRgb(hex) {
  const n = parseInt(hex.slice(1), 16)
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255]
}
export function rgbToHex([r, g, b]) {
  return '#' + [r, g, b].map((v) => clamp(Math.round(v), 0, 255).toString(16).padStart(2, '0')).join('').toUpperCase()
}
// p = how much of b to mix into a (0..1)
export function mix(a, b, p) {
  const A = hexToRgb(a), B = hexToRgb(b)
  return rgbToHex(A.map((v, i) => v + (B[i] - v) * p))
}
export function hexToHsv(hex) {
  const [r, g, b] = hexToRgb(hex).map((v) => v / 255)
  const max = Math.max(r, g, b), min = Math.min(r, g, b), d = max - min
  let h = 0
  if (d) {
    if (max === r) h = ((g - b) / d + (g < b ? 6 : 0)) * 60
    else if (max === g) h = ((b - r) / d + 2) * 60
    else h = ((r - g) / d + 4) * 60
  }
  return [h, max ? d / max : 0, max]
}
export function hsvToHex(h, s, v) {
  const f = (n) => {
    const k = (n + h / 60) % 6
    return v - v * s * Math.max(0, Math.min(k, 4 - k, 1))
  }
  return rgbToHex([f(5) * 255, f(3) * 255, f(1) * 255])
}

export const PRESETS = {
  furina: {
    name: 'Furina', sub: 'Blue',
    bg: '#0E1626', panel: '#15223A', editor: '#101B30', raised: '#1D2E4C', border: '#263A5E',
    accent: '#4FA8FF', soft: '#9FD8FF', code: '#58BEFF', text: '#EAF2FF',
    prev: ['#4FA8FF', '#9FD8FF'],
  },
  nahida: {
    name: 'Nahida', sub: 'Green',
    bg: '#0D1812', panel: '#14251B', editor: '#0F1D15', raised: '#1D3526', border: '#27492F',
    accent: '#7BC96F', soft: '#C8E6A0', code: '#8FD97F', text: '#EDF8EA',
    prev: ['#7BC96F', '#C8E6A0'],
  },
  hutao: {
    name: 'Hu Tao', sub: 'Red',
    bg: '#180F11', panel: '#251519', editor: '#1D1114', raised: '#391D22', border: '#582A31',
    accent: '#E5533D', soft: '#FFB08A', code: '#FF7A5C', text: '#FBEEEB',
    prev: ['#E5533D', '#FFB08A'],
  },
}

export const CUSTOM_KEYS = [
  ['bg', 'Background'],
  ['panel', 'Panel'],
  ['editor', 'Editor background'],
  ['accent', 'Accent'],
  ['text', 'Text'],
  ['border', 'Border'],
]

export const CUSTOM_DEFAULT = Object.fromEntries(CUSTOM_KEYS.map(([k]) => [k, PRESETS.furina[k]]))

export function customTheme(c) {
  return {
    ...c,
    raised: mix(c.panel, c.accent, 0.1),
    soft: mix(c.accent, '#FFFFFF', 0.5),
    code: mix(c.accent, '#FFFFFF', 0.22),
  }
}

export function themeVars(t) {
  return {
    '--bg': t.bg, '--panel': t.panel, '--editor': t.editor, '--raised': t.raised, '--border': t.border,
    '--accent': t.accent, '--soft': t.soft, '--code': t.code, '--text': t.text,
    '--muted': mix(t.text, t.bg, 0.42),
    '--dim': mix(t.text, t.bg, 0.64),
    '--line': mix(t.panel, t.border, 0.55),
    '--on-accent': hexToRgb(t.accent).reduce((a, v) => a + v, 0) > 480 ? '#06101F' : '#FFFFFF',
  }
}
