import type { PredictOption } from '../../game/modes/predict'

interface PredictCardsProps {
  options: readonly PredictOption[]
  onChoose: (optionId: string) => void
}

const cardClass =
  'flex min-h-14 items-center justify-between gap-3 rounded-xl border-2 border-violet-400 bg-violet-600 px-4 py-3 text-left text-lg font-semibold text-white hover:bg-violet-500 focus:outline-2 focus:outline-offset-2 focus:outline-sky-400'

export function PredictCards({ options, onChoose }: PredictCardsProps) {
  return (
    <div className="sticky bottom-3 z-10 flex flex-col gap-2 rounded-2xl border border-slate-600 bg-slate-800/95 p-3 shadow-lg backdrop-blur">
      {options.map((option, i) => (
        <button
          key={option.id}
          type="button"
          aria-keyshortcuts={String(i + 1)}
          onClick={() => onChoose(option.id)}
          className={cardClass}
        >
          {option.label}
          <kbd
            aria-hidden="true"
            className="hidden rounded border border-white/30 px-1 text-xs font-normal opacity-80 sm:inline"
          >
            {i + 1}
          </kbd>
        </button>
      ))}
    </div>
  )
}
