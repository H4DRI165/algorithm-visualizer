import type { ReactNode } from 'react'

interface PromptCardProps {
  /** Short name of this kind of decision, such as "Compare neighbours". */
  eyebrow?: string
  question: string
  /** A quiet reminder of the rule. Hidden on small screens to save room. */
  note?: string
  children: ReactNode
}

export function PromptCard({
  eyebrow,
  question,
  note,
  children,
}: PromptCardProps) {
  return (
    <section
      aria-label="Your move"
      className="sticky bottom-3 z-10 flex flex-col gap-3 rounded-2xl border border-slate-600 bg-slate-800/95 p-4 shadow-lg backdrop-blur"
    >
      {eyebrow && (
        <p className="text-xs font-semibold uppercase tracking-wide text-sky-300">
          {eyebrow}
        </p>
      )}
      <p className="text-lg font-semibold text-slate-100">{question}</p>
      {children}
      {note && (
        <details className="hidden text-sm text-slate-400 sm:block">
          <summary className="cursor-pointer focus:outline-2 focus:outline-sky-400">
            Need a reminder?
          </summary>
          <p className="mt-1">{note}</p>
        </details>
      )}
    </section>
  )
}
