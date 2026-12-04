import { useEffect, useMemo, useState } from 'react'
import type { SortingAlgorithm } from '../../algorithms/registry'
import type { BoxState } from '../board/boxState'
import { getWatchView } from '../../game/views/watchView'

const INPUT = [6, 3, 8, 2, 5, 1, 7]
const TICK_MS = 450
const HOLD_TICKS = 4

const BAR_CLASSES: Record<BoxState, string> = {
  idle: 'bg-slate-500',
  comparing: 'bg-amber-400',
  swapping: 'bg-amber-400',
  sorted: 'bg-slate-700',
  selected: 'bg-sky-400',
  writing: 'bg-emerald-400',
  discarded: 'bg-slate-800',
  found: 'bg-emerald-400',
}

function prefersReducedMotion(): boolean {
  return (
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  )
}

/** A tiny looping animation of the algorithm sorting a short list. */
export function MiniSort({ algorithm }: { algorithm: SortingAlgorithm }) {
  const steps = useMemo(
    () => algorithm.run(INPUT, { order: 'asc' }),
    [algorithm],
  )
  const [reduced] = useState(prefersReducedMotion)
  const [tick, setTick] = useState(0)
  const cycle = steps.length + HOLD_TICKS

  useEffect(() => {
    if (reduced) return
    const id = setInterval(() => setTick((t) => (t + 1) % cycle), TICK_MS)
    return () => clearInterval(id)
  }, [reduced, cycle])

  // With reduced motion the thumbnail just shows the finished result.
  const position = reduced ? steps.length : Math.min(tick, steps.length)
  const view = useMemo(
    () => getWatchView(INPUT, steps, position),
    [steps, position],
  )

  return (
    <div
      aria-hidden="true"
      className="flex h-24 items-end justify-center gap-1 rounded-lg bg-slate-900 px-3 pb-2 pt-2"
    >
      {view.values.map((value, i) => (
        <div
          key={i}
          style={{ height: 10 + value * 9 }}
          className={`w-5 rounded-sm transition-all ${BAR_CLASSES[view.states[i] ?? 'idle']}`}
        />
      ))}
    </div>
  )
}
