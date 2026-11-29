import { useId, useRef, useState, type KeyboardEvent } from 'react'
import { DEFAULT_LANG, LANGS, type Lang } from '../../code/listing'

interface CodePanelProps {
  lines: readonly string[]
  activeLine?: number
  /** A line that lights up briefly, such as the swap after a correct swap. */
  flashLine?: number
  /** The line that explains the answer the player just missed. */
  tutorLine?: number
  /** Start collapsed on phones and tablets so the board gets the screen. */
  collapseOnSmall?: boolean
  /** Current language. Tabs are shown only when `onLangChange` is given. */
  lang?: Lang
  onLangChange?: (lang: Lang) => void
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
  lang = DEFAULT_LANG,
  onLangChange,
}: CodePanelProps) {
  const [open, setOpen] = useState(() => startsOpen(collapseOnSmall))
  const [seenTutor, setSeenTutor] = useState(tutorLine)
  const baseId = useId()
  const panelId = `${baseId}-panel`
  const tabRefs = useRef<Partial<Record<Lang, HTMLButtonElement | null>>>({})

  // A new tutor line opens the panel, so a mistake is never explained out of sight.
  if (tutorLine !== seenTutor) {
    setSeenTutor(tutorLine)
    if (tutorLine !== undefined) setOpen(true)
  }

  function onTabKeyDown(e: KeyboardEvent<HTMLButtonElement>) {
    const current = LANGS.findIndex((l) => l.id === lang)
    let next: number
    switch (e.key) {
      case 'ArrowRight':
        next = (current + 1) % LANGS.length
        break
      case 'ArrowLeft':
        next = (current - 1 + LANGS.length) % LANGS.length
        break
      case 'Home':
        next = 0
        break
      case 'End':
        next = LANGS.length - 1
        break
      default:
        return
    }
    e.preventDefault()
    const target = LANGS[next]
    if (!target) return
    onLangChange?.(target.id)
    tabRefs.current[target.id]?.focus()
  }

  return (
    <section
      aria-label="Code"
      className="rounded-lg border border-slate-700 bg-slate-900"
    >
      <div className="flex items-center justify-between gap-2 border-b border-slate-700 px-3 py-2">
        {onLangChange ? (
          <div
            role="tablist"
            aria-label="Code language"
            className="flex flex-wrap gap-1"
          >
            {LANGS.map((l) => {
              const selected = l.id === lang
              return (
                <button
                  key={l.id}
                  ref={(el) => {
                    tabRefs.current[l.id] = el
                  }}
                  id={`${baseId}-tab-${l.id}`}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  aria-controls={panelId}
                  tabIndex={selected ? 0 : -1}
                  onClick={() => onLangChange(l.id)}
                  onKeyDown={onTabKeyDown}
                  className={`rounded-md border px-3 py-1 text-xs focus:outline-2 focus:outline-sky-400 ${
                    selected
                      ? 'border-sky-400 bg-sky-500/20 text-sky-100'
                      : 'border-slate-600 text-slate-300 hover:bg-slate-700'
                  }`}
                >
                  {l.label}
                </button>
              )
            })}
          </div>
        ) : (
          <h3 className="text-sm font-semibold text-slate-300">TypeScript</h3>
        )}
        <button
          type="button"
          aria-expanded={open}
          aria-controls={panelId}
          onClick={() => setOpen((o) => !o)}
          className="rounded-md border border-slate-600 px-3 py-1 text-xs hover:bg-slate-700 focus:outline-2 focus:outline-sky-400"
        >
          {open ? 'Hide code' : 'Show code'}
        </button>
      </div>

      <div
        id={panelId}
        role={onLangChange ? 'tabpanel' : undefined}
        aria-labelledby={onLangChange ? `${baseId}-tab-${lang}` : undefined}
      >
        {open && (
          <ol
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
      </div>
    </section>
  )
}
