import type { ReactNode } from 'react'
import type { Stars } from '../../game/core/scoring'

interface EndPanelProps {
  title: string
  stars: Stars
  children?: ReactNode
}

export function EndPanel({ title, stars, children }: EndPanelProps) {
  return (
    <div className="flex flex-col items-center gap-3 rounded-lg border border-slate-700 bg-slate-800 p-4">
      <p className="text-lg font-semibold">{title}</p>
      <span
        role="img"
        aria-label={`${stars} of 3 stars`}
        className="text-2xl text-amber-300"
      >
        {'★'.repeat(stars)}
        {'☆'.repeat(3 - stars)}
      </span>
      <div className="flex flex-wrap justify-center gap-3">{children}</div>
    </div>
  )
}
