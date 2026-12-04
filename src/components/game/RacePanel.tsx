import type { SearchWatchView } from '../../game/views/searchView'
import type { WatchView } from '../../game/views/watchView'
import { Board } from '../board/Board'

interface RacePanelProps {
  name: string
  view: WatchView | SearchWatchView
  finished: boolean
  target?: number
}

export function RacePanel({ name, view, finished, target }: RacePanelProps) {
  const isSort = 'swaps' in view
  const operations = isSort
    ? view.comparisons + view.swaps + view.writes
    : view.comparisons

  return (
    <section
      aria-label={name}
      className="flex min-w-0 flex-col gap-3 rounded-lg border border-slate-700 bg-slate-900 p-4"
    >
      <div className="flex items-center justify-between gap-2">
        <h3 className="font-semibold">{name}</h3>
        {finished && (
          <span className="rounded-md border border-emerald-400 bg-emerald-500/20 px-2 py-0.5 text-xs text-emerald-200">
            Finished
          </span>
        )}
      </div>
      <Board values={view.values} states={view.states} target={target} />
      <p className="text-center text-sm text-slate-300">
        {isSort ? (
          <>
            Operations <strong>{operations}</strong> ({view.comparisons}{' '}
            comparisons + {view.swaps} swaps
            {view.writes > 0 && ` + ${view.writes} writes`})
          </>
        ) : (
          <>
            Operations <strong>{operations}</strong> ({view.comparisons}{' '}
            comparisons)
          </>
        )}
      </p>
    </section>
  )
}
