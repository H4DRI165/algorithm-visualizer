export type BoxState =
  | 'idle'
  | 'comparing'
  | 'swapping'
  | 'writing'
  | 'sorted'
  | 'selected'
  | 'discarded'
  | 'found'

export const BOX_STATE_LABELS: Record<BoxState, string> = {
  idle: 'idle',
  comparing: 'comparing',
  swapping: 'swapping',
  sorted: 'sorted',
  selected: 'selected',
  writing: 'writing',
  discarded: 'discarded',
  found: 'found',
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
  writing:
    'border-emerald-300 bg-emerald-400 text-slate-900 ring-4 ring-emerald-400/30',
  discarded: 'border-slate-700 bg-slate-900/50 text-slate-500 opacity-50',
  found:
    'border-emerald-300 bg-emerald-400 text-slate-900 ring-4 ring-emerald-400/30',
}

export function boxCaption(state: BoxState): string {
  if (state === 'idle') return ''
  if (state === 'sorted') return '✓ sorted'
  if (state === 'found') return '✓ found'
  if (state === 'discarded') return '✗ out'
  return BOX_STATE_LABELS[state]
}

export const MIN_BOX_HEIGHT = 48
export const MAX_BOX_HEIGHT = 144

/** Taller box = bigger number, scaled to the biggest box on the board. */
export function boxHeight(value: number, max: number = 99): number {
  const ratio = max > 0 ? Math.min(Math.max(value / max, 0), 1) : 0
  return Math.round(MIN_BOX_HEIGHT + ratio * (MAX_BOX_HEIGHT - MIN_BOX_HEIGHT))
}
