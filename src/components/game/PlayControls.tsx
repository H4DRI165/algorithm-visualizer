import type { PromptOption } from '../../game/views/prompt'
import type { SearchPromptOption } from '../../game/views/searchPrompt'

type AnyPromptOption = PromptOption | SearchPromptOption

interface PlayControlsProps<TOption extends AnyPromptOption = AnyPromptOption> {
  options: readonly TOption[]
  onChoose: (move: TOption['move']) => void
}

const buttonClass =
  'flex min-h-14 flex-1 items-center justify-center gap-2 rounded-xl border-2 px-4 py-2 font-bold text-white focus:outline-2 focus:outline-offset-2 focus:outline-sky-400 disabled:cursor-not-allowed disabled:opacity-40'

const TONES: Record<AnyPromptOption['id'], string> = {
  swap: 'border-violet-400 bg-violet-600 hover:bg-violet-500',
  select: 'border-violet-400 bg-violet-600 hover:bg-violet-500',
  keep: 'border-emerald-400 bg-emerald-700 hover:bg-emerald-600',
  left: 'border-violet-400 bg-violet-600 hover:bg-violet-500',
  right: 'border-emerald-400 bg-emerald-700 hover:bg-emerald-600',
  move: 'border-violet-400 bg-violet-600 hover:bg-violet-500',
  found: 'border-sky-400 bg-sky-600 hover:bg-sky-500',
  next: 'border-violet-400 bg-violet-600 hover:bg-violet-500',
}

export function PlayControls<TOption extends AnyPromptOption>({
  options,
  onChoose,
}: PlayControlsProps<TOption>) {
  return (
    <div className="flex gap-3">
      {options.map((option) => (
        <button
          key={option.id}
          type="button"
          aria-keyshortcuts={option.shortcut}
          aria-label={
            option.detail ? `${option.label}, ${option.detail}` : option.label
          }
          onClick={() => onChoose(option.move)}
          className={`${buttonClass} ${TONES[option.id]}`}
        >
          <span className="flex flex-col items-center leading-tight">
            <span className="text-xl">{option.label}</span>
            {option.detail && (
              <span className="text-sm font-normal opacity-90">
                {option.detail}
              </span>
            )}
          </span>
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
