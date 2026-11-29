import type { BoxState } from './boxState'
import {
  BOX_STATE_CLASSES,
  BOX_STATE_LABELS,
  boxCaption,
  boxHeight,
} from './boxState'

interface BoxProps {
  value: number
  position: number
  state?: BoxState
  pointer?: string
  /** Biggest value on the board. Sets the height scale. */
  maxValue?: number
}

export function Box({
  value,
  position,
  state = 'idle',
  pointer,
  maxValue,
}: BoxProps) {
  const label = BOX_STATE_LABELS[state]

  return (
    <div
      role="listitem"
      aria-label={`Box ${position + 1}: ${value}, ${label}`}
      data-state={state}
      className="flex min-w-0 max-w-20 flex-1 flex-col items-center gap-1"
    >
      <div
        style={{ height: boxHeight(value, maxValue) }}
        className={`flex w-full flex-col items-center justify-center rounded-lg border-2 transition-colors animate-pop motion-reduce:animate-none ${BOX_STATE_CLASSES[state]}`}
      >
        <span className="text-lg font-bold sm:text-xl">{value}</span>
        <span className="h-3 max-w-full truncate px-0.5 text-[9px] leading-3 sm:text-[10px]">
          {boxCaption(state)}
        </span>
      </div>
      <span className="text-xs text-slate-400">{position + 1}</span>
      <span
        aria-hidden="true"
        className="h-4 text-xs font-semibold text-amber-300"
      >
        {pointer}
      </span>
    </div>
  )
}
