import type { PromptOption } from '../../game/views/prompt'
import type { Move } from '../../game/core/types'

interface PlayControlsProps {
  options: readonly PromptOption[]
  onChoose: (move: Move) => void
}

const buttonClass =
  'flex min-h-14 flex-1 items-center justify-center gap-2 rounded-xl border-2 px-4 py-3 text-xl font-bold text-white focus:outline-2 focus:outline-offset-2 focus:outline-sky-400 disabled:cursor-not-allowed disabled:opacity-40'

const TONES: Record<PromptOption['id'], string> = {
  swap: 'border-violet-400 bg-violet-600 hover:bg-violet-500',
  select: 'border-violet-400 bg-violet-600 hover:bg-violet-500',
  keep: 'border-emerald-400 bg-emerald-700 hover:bg-emerald-600',
  left: 'border-violet-400 bg-violet-600 hover:bg-violet-500',
  right: 'border-emerald-400 bg-emerald-700 hover:bg-emerald-600',
  move: 'border-violet-400 bg-violet-600 hover:bg-violet-500',
}

export function PlayControls({ options, onChoose }: PlayControlsProps) {
  return (
    <div className="sticky bottom-3 z-10 flex gap-3 rounded-2xl border border-slate-600 bg-slate-800/95 p-3 shadow-lg backdrop-blur">
      {options.map((option) => (
        <button
          key={option.id}
          type="button"
          aria-keyshortcuts={option.shortcut}
          onClick={() => onChoose(option.move)}
          className={`${buttonClass} ${TONES[option.id]}`}
        >
          {option.label}
          <kbd
            aria-hidden="true"
            className="hidden rounded border border-white/30 px-1 text-xs font-normal opacity-80 sm:inline"
          >
            {option.shortcut}
          </kbd>
        </button>
      ))}
    </div>
  )
}
