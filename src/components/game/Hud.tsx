import { HINT_COST } from '../../game/core/scoring'

interface HudProps {
  lives: number
  maxLives: number
  score: number
  streak: number
  mistakes?: number
  onHint?: () => void
}

export function Hud({
  lives,
  maxLives,
  score,
  streak,
  mistakes,
  onHint,
}: HudProps) {
  return (
    <div className="flex items-stretch gap-2">
      <section
        aria-label="Game stats"
        className="flex flex-1 flex-wrap items-center justify-between gap-x-5 gap-y-1 rounded-lg border border-slate-700 bg-slate-800 px-4 py-2 text-sm"
      >
        <span
          role="img"
          aria-label={`Lives: ${lives} of ${maxLives}`}
          className="text-lg tracking-wide text-rose-400"
        >
          {'♥'.repeat(lives)}
          {'♡'.repeat(Math.max(0, maxLives - lives))}
        </span>
        <span>
          Score <strong>{score}</strong>
        </span>
        <span>
          Streak <strong>{streak}</strong>
        </span>
        {mistakes !== undefined && (
          <span className="hidden sm:inline">
            Mistakes <strong>{mistakes}</strong>
          </span>
        )}
      </section>

      {onHint && (
        <button
          type="button"
          aria-label={`Hint (-${HINT_COST} pts)`}
          aria-keyshortcuts="H"
          onClick={onHint}
          className="flex flex-col items-center justify-center rounded-lg border border-slate-600 px-3 text-xs hover:bg-slate-700 focus:outline-2 focus:outline-sky-400"
        >
          <span aria-hidden="true" className="text-base leading-none">
            💡
          </span>
          <span aria-hidden="true">-{HINT_COST}</span>
        </button>
      )}
    </div>
  )
}
