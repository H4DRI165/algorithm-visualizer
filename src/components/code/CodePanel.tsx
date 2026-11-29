import { useId, useState } from 'react'

interface CodePanelProps {
  lines: readonly string[]
  activeLine?: number
  /** A line that lights up briefly, such as the swap after a correct swap. */
  flashLine?: number
  /** The line that explains the answer the player just missed. */
  tutorLine?: number
  /** Start collapsed on phones and tablets so the board gets the screen. */
  collapseOnSmall?: boolean
}

function lineClass(active: boolean, flash: boolean, tutor: boolean): string {
  if (tutor) return 'border-rose-400 bg-rose-500/25 text-rose-100'
  if (active) return 'border-sky-400 bg-sky-500/20 text-sky-100'
  if (flash) return 'border-amber-400 bg-amber-500/30 text-amber-100'
  return 'border-transparent text-slate-300'
}

function startsOpen(collapseOnSmall: boolean): boolean {
  if (!collapseOnSmall) return true
  if (typeof window.matchMedia !== 'function') return true
  return !window.matchMedia('(max-width: 1023px)').matches
}

export function CodePanel({
  lines,
  activeLine,
  flashLine,
  tutorLine,
  collapseOnSmall = false,
}: CodePanelProps) {
  const [open, setOpen] = useState(() => startsOpen(collapseOnSmall))
  const [seenTutor, setSeenTutor] = useState(tutorLine)
  const listId = useId()

  // A new tutor line opens the panel, so a mistake is never explained out of sight.
  if (tutorLine !== seenTutor) {
    setSeenTutor(tutorLine)
    if (tutorLine !== undefined) setOpen(true)
  }

  return (
    <section
      aria-label="Code"
      className="rounded-lg border border-slate-700 bg-slate-900"
    >
      <div className="flex items-center justify-between border-b border-slate-700 px-3 py-2">
        <h3 className="text-sm font-semibold text-slate-300">TypeScript</h3>
        <button
          type="button"
          aria-expanded={open}
          aria-controls={listId}
          onClick={() => setOpen((o) => !o)}
          className="rounded-md border border-slate-600 px-3 py-1 text-xs hover:bg-slate-700 focus:outline-2 focus:outline-sky-400"
        >
          {open ? 'Hide code' : 'Show code'}
        </button>
      </div>

      {open && (
        <ol
          id={listId}
          aria-label="Code listing"
          className="overflow-x-auto py-2 font-mono text-sm"
        >
          {lines.map((line, i) => {
            const n = i + 1
            const active = n === activeLine
            const tutor = n === tutorLine
            const flash = n === flashLine && !active
            return (
              <li
                key={n}
                aria-current={active ? 'step' : undefined}
                data-flash={flash ? 'true' : undefined}
                data-tutor={tutor ? 'true' : undefined}
                className={`flex gap-2 border-l-4 px-2 transition-colors ${lineClass(active, flash, tutor)}`}
              >
                <span
                  aria-hidden="true"
                  className="w-5 shrink-0 select-none text-right text-slate-400"
                >
                  {n}
                </span>
                <span
                  aria-hidden="true"
                  className={`w-3 shrink-0 select-none ${tutor ? 'font-bold text-rose-300' : 'text-sky-300'}`}
                >
                  {tutor ? '!' : active ? '▶' : ''}
                </span>
                <code className="whitespace-pre">{line}</code>
              </li>
            )
          })}
        </ol>
      )}
    </section>
  )
}
