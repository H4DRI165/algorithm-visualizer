export type Shape =
  'circle' | 'square' | 'triangle' | 'diamond' | 'cross' | 'hexagon'

interface Style {
  color: string
  shape: Shape
}

// Colour and marker shape both identify an algorithm, so the charts
// still work without telling colours apart.
const STYLES: Record<string, Style> = {
  'bubble-sort': { color: '#f472b6', shape: 'circle' },
  'selection-sort': { color: '#38bdf8', shape: 'square' },
  'insertion-sort': { color: '#a78bfa', shape: 'triangle' },
  'merge-sort': { color: '#34d399', shape: 'diamond' },
  'quick-sort': { color: '#fbbf24', shape: 'cross' },
  'heap-sort': { color: '#fb923c', shape: 'hexagon' },
}

const FALLBACK: Style = { color: '#cbd5e1', shape: 'circle' }

export function styleFor(id: string): Style {
  return STYLES[id] ?? FALLBACK
}
