export type BoxState = 'idle' | 'comparing' | 'swapping' | 'sorted' | 'selected'

export const BOX_STATE_LABELS: Record<BoxState, string> = {
  idle: 'idle',
  comparing: 'comparing',
  swapping: 'swapping',
  sorted: 'sorted',
  selected: 'selected',
}

export const BOX_STATE_CLASSES: Record<BoxState, string> = {
  idle: 'border-slate-500 bg-slate-700 text-slate-100',
  comparing:
    'border-amber-300 bg-amber-400 text-slate-900 ring-4 ring-amber-400/30',
  swapping:
    'border-amber-300 bg-amber-400 text-slate-900 ring-4 ring-amber-400/30',
  sorted: 'border-slate-700 bg-slate-800/60 text-slate-400',
  selected:
    'border-sky-300 bg-slate-700 text-sky-100 ring-2 ring-sky-400 ring-offset-2 ring-offset-slate-900',
}

export function boxCaption(state: BoxState): string {
  if (state === 'idle') return ''
  if (state === 'sorted') return '✓ sorted'
  return BOX_STATE_LABELS[state]
}

/** Taller box = bigger number, so order is visible without reading digits. */
export function boxHeight(value: number): number {
  return Math.round(56 + value * 0.9)
}
