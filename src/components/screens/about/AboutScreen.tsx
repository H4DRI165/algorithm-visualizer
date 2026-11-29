import { useMemo } from 'react'
import { sortingAlgorithms } from '../../../algorithms/registry'
import {
  SCALING_SIZES,
  scalingSeries,
  shapeRows,
} from '../../../game/core/stats'
import { BarChart } from '../../about/BarChart'
import { DataTable } from '../../about/DataTable'
import { Legend } from '../../about/Legend'
import { LineChart } from '../../about/LineChart'
import { MiniSort } from '../../about/MiniSort'
import { EXPLANATIONS } from '../../../algorithms/explanation'

interface AboutScreenProps {
  onBack: () => void
}

const BAR_SIZE = 8

export function AboutScreen({ onBack }: AboutScreenProps) {
  const series = useMemo(() => scalingSeries(sortingAlgorithms), [])
  const rows = useMemo(() => shapeRows(sortingAlgorithms, BAR_SIZE), [])

  const lastSize = SCALING_SIZES[SCALING_SIZES.length - 1] ?? 0
  const leader = series.reduce<(typeof series)[number] | undefined>(
    (best, s) => {
      const value = s.values[s.values.length - 1] ?? Infinity
      const bestValue = best?.values[best.values.length - 1] ?? Infinity
      return value < bestValue ? s : best
    },
    undefined,
  )
  const leaderValue = leader?.values[leader.values.length - 1]

  return (
    <div className="flex w-full max-w-7xl flex-col items-start gap-8">
      <button
        type="button"
        onClick={onBack}
        className="rounded-md border border-slate-600 px-4 py-1 text-sm hover:bg-slate-700 focus:outline-2 focus:outline-sky-400"
      >
        Back to map
      </button>

      <div className="flex flex-col gap-2">
        <h2 className="text-2xl font-semibold">About the sorts</h2>
        <p className="text-slate-300">
          Three ways to put the same boxes in order. Watch each one work, then
          see how much effort it takes.
        </p>
      </div>

      <ul
        aria-label="Sorting algorithms"
        className="grid w-full gap-4 md:grid-cols-3"
      >
        {sortingAlgorithms.map((algorithm) => {
          const text = EXPLANATIONS[algorithm.id]
          const c = algorithm.complexity
          return (
            <li
              key={algorithm.id}
              className="flex flex-col gap-3 rounded-xl border border-slate-700 bg-slate-800 p-4"
            >
              <MiniSort algorithm={algorithm} />
              <h3 className="text-lg font-semibold">{algorithm.name}</h3>
              <ul
                aria-label={`${algorithm.name} complexity`}
                className="flex flex-wrap gap-2 text-xs"
              >
                {(
                  [
                    ['Best', c.best],
                    ['Average', c.average],
                    ['Worst', c.worst],
                    ['Space', c.space],
                  ] as const
                ).map(([name, value]) => (
                  <li
                    key={name}
                    className="rounded-full border border-slate-600 px-2 py-0.5 text-slate-200"
                  >
                    {`${name} ${value}`}
                  </li>
                ))}
              </ul>
              {text && (
                <div className="flex flex-col gap-2 text-sm text-slate-300">
                  <p>{text.summary}</p>
                  <p>
                    <strong className="text-slate-100">Think of it as: </strong>
                    {text.analogy}
                  </p>
                  <p>
                    <strong className="text-slate-100">Best for: </strong>
                    {text.whenToUse}
                  </p>
                </div>
              )}
            </li>
          )
        })}
      </ul>

      <section
        aria-labelledby="about-scaling"
        className="flex w-full flex-col gap-3 rounded-xl border border-slate-700 bg-slate-800 p-4"
      >
        <h3 id="about-scaling" className="text-lg font-semibold">
          Operations as the list grows
        </h3>
        <p className="text-sm text-slate-300">
          Operations are comparisons plus swaps. Each point is the average over
          20 random lists, and every algorithm sorts the same lists.
        </p>
        <Legend items={series} />
        <LineChart
          sizes={SCALING_SIZES}
          series={series}
          label="Line chart: average operations for each algorithm from 5 to 50 boxes"
        />
        {leader && leaderValue !== undefined && (
          <p className="text-sm text-slate-200">
            {`At ${lastSize} boxes, ${leader.name} needs the fewest operations on average (${leaderValue}).`}
          </p>
        )}
        <DataTable
          caption="Average operations by number of boxes"
          columns={['Boxes', ...series.map((s) => s.name)]}
          rows={SCALING_SIZES.map((n, i) => [
            n,
            ...series.map((s) => s.values[i] ?? 0),
          ])}
        />
      </section>

      <section
        aria-labelledby="about-shapes"
        className="flex w-full flex-col gap-3 rounded-xl border border-slate-700 bg-slate-800 p-4"
      >
        <h3 id="about-shapes" className="text-lg font-semibold">
          It depends on how the list starts
        </h3>
        <p className="text-sm text-slate-300">
          {`${BAR_SIZE} boxes. Insertion sort needs far fewer operations when the list is already sorted, while selection sort does the same amount of checking whatever the shape.`}
        </p>
        <Legend items={rows[0]?.values ?? []} />
        <BarChart
          rows={rows}
          label={`Bar chart: average operations for each algorithm on ${BAR_SIZE} boxes, by starting shape`}
        />
        <DataTable
          caption="Average operations by starting shape"
          columns={['Shape', ...(rows[0]?.values.map((v) => v.name) ?? [])]}
          rows={rows.map((r) => [r.label, ...r.values.map((v) => v.value)])}
        />
      </section>
    </div>
  )
}
