import {
  BOX_STATE_CLASSES,
  BOX_STATE_LABELS,
  boxCaption,
  boxHeight,
  type BoxState,
} from './boxState'

interface PickBoardProps {
  values: readonly number[]
  states?: readonly BoxState[]
  disabled?: boolean
  onPick: (index: number) => void
}

export function PickBoard({
  values,
  states = [],
  disabled = false,
  onPick,
}: PickBoardProps) {
  const maxValue = Math.max(1, ...values)
  return (
    <ul
      aria-label="Boxes"
      className="flex items-end justify-center gap-1.5 sm:gap-2"
    >
      {values.map((value, i) => {
        const state = states[i] ?? 'idle'
        const label = BOX_STATE_LABELS[state]
        return (
          <li
            key={i}
            className="flex min-w-0 max-w-20 flex-1 flex-col items-center gap-1"
          >
            <button
              type="button"
              disabled={disabled}
              style={{ height: boxHeight(value, maxValue) }}
              aria-label={`Box ${i + 1}: ${value}, ${label}`}
              onClick={() => onPick(i)}
              className={`flex w-full flex-col items-center justify-center rounded-lg border-2 transition-colors focus:outline-2 focus:outline-offset-2 focus:outline-sky-400 enabled:hover:brightness-125 disabled:cursor-default ${BOX_STATE_CLASSES[state]}`}
            >
              <span className="text-lg font-bold sm:text-xl">{value}</span>
              <span className="h-3 max-w-full truncate px-0.5 text-[9px] leading-3 sm:text-[10px]">
                {boxCaption(state)}
              </span>
            </button>
            <span className="text-xs text-slate-400">{i + 1}</span>
          </li>
        )
      })}
    </ul>
  )
}
