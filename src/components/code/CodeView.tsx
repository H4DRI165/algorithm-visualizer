import type { CodeListing } from '../../code/listing'
import { lineForAnchor } from '../../code/listing'
import { tutorNote, type Tutor } from '../../game/views/tutor'
import { useLanguage } from '../../hooks/common/useLanguage'
import { CodePanel } from './CodePanel'
import { VariablesPanel } from './VariablesPanel'
import { StackPanel } from './StackPanel'

interface CodeViewProps {
  listing: CodeListing
  anchor?: string
  flashAnchor?: string
  vars?: Record<string, number>
  /** Open calls of a recursive sort. Hidden when not given. */
  stack?: readonly string[]
  /** Set after a wrong answer: highlights the line that explains it. */
  tutor?: Tutor
  collapseOnSmall?: boolean
}

export function CodeView({
  listing,
  anchor,
  flashAnchor,
  vars,
  stack,
  tutor,
  collapseOnSmall,
}: CodeViewProps) {
  const [lang, setLang] = useLanguage()
  const tutorLine = lineForAnchor(listing, tutor?.anchor)

  return (
    <div className="flex flex-col gap-4">
      <CodePanel
        lines={listing.lines}
        activeLine={lineForAnchor(listing, anchor)}
        flashLine={lineForAnchor(listing, flashAnchor)}
        tutorLine={tutorLine}
        collapseOnSmall={collapseOnSmall}
        lang={lang}
        onLangChange={setLang}
      />
      {tutor && tutorLine !== undefined && (
        <p className="rounded-lg border border-rose-400 bg-rose-500/10 px-3 py-2 text-sm text-rose-100">
          {tutorNote(tutor.kind, tutorLine)}
        </p>
      )}
      <VariablesPanel vars={vars} />
      {stack && <StackPanel frames={stack} />}
    </div>
  )
}
