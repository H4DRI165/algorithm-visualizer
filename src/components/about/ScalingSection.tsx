import { useState } from 'react'
import type { Series } from '../../game/core/stats'
import { DataTable } from './DataTable'
import { Legend } from './Legend'
import { LineChart, type ChartScale } from './LineChart'

interface ScalingSectionProps {
  sizes: readonly number[]
  series: readonly Series[]
}

const SCALES: { id: ChartScale; label: string; note: string }[] = [
  {
    id: 'linear',
    label: 'Linear',
    note: 'The slow sorts shoot up while the fast ones look flat. That is what a slow sort does to a big list.',
  },
  {
    id: 'log',
    label: 'Log',
    note: 'Each gridline is 10 times more operations, so you can tell the fast sorts apart.',
  },
]

const count = new Intl.NumberFormat('en-US', { maximumFractionDigits: 0 })

export function ScalingSection({ sizes, series }: ScalingSectionProps) {
  const [scale, setScale] = useState<ChartScale>('linear')
  const active = SCALES.find((s) => s.id === scale)

  const last = sizes.length - 1
  const lastSize = sizes[last] ?? 0
  const ranked = series
    .map((s) => ({ name: s.name, value: s.values[last] ?? 0 }))
    .sort((a, b) => a.value - b.value)
  const best = ranked[0]
  const worst = ranked[ranked.length - 1]
  const ratio =
    best && worst && best.value > 0
      ? Math.round(worst.value / best.value)
      : null

  return (
    <section
      aria-labelledby="about-scaling"
      className="flex w-full flex-col gap-3 rounded-xl border border-slate-700 bg-slate-800 p-4"
    >
      <h3 id="about-scaling" className="text-lg font-semibold">
        Operations as the list grows
      </h3>
      <p className="text-sm text-slate-300">
        Operations are comparisons, swaps and writes. Each point is an average
        over several random lists (20 for small lists, fewer for big ones), and
        every algorithm sorts the same lists.
      </p>
      <p className="text-sm text-slate-300">
        Double the list and a slow O(n²) sort does about four times the work. A
        fast O(n log n) sort does only a little more than twice.
      </p>

      <div role="group" aria-label="Chart scale" className="flex gap-2">
        {SCALES.map((s) => (
          <button
            key={s.id}
            type="button"
            aria-pressed={s.id === scale}
            onClick={() => setScale(s.id)}
            className={`rounded-full border px-4 py-1 text-sm focus:outline-2 focus:outline-sky-400 ${
              s.id === scale
                ? 'border-violet-400 bg-violet-600 text-white'
                : 'border-slate-600 text-slate-200 hover:bg-slate-700'
            }`}
          >
            {s.label}
          </button>
        ))}
      </div>
      <p className="text-sm text-slate-400">{active?.note}</p>

      <Legend items={series} />
      <LineChart
        sizes={sizes}
        series={series}
        scale={scale}
        label={`Line chart, ${scale} scale: average operations for each algorithm from ${count.format(sizes[0] ?? 0)} to ${count.format(lastSize)} boxes`}
      />

      {best && worst && ratio !== null && (
        <p className="text-sm text-slate-200">
          {`At ${count.format(lastSize)} boxes, ${best.name} needs about ${count.format(best.value)} operations. ${worst.name} needs about ${count.format(worst.value)}, roughly ${count.format(ratio)} times more.`}
        </p>
      )}

      <DataTable
        caption="Average operations by number of boxes"
        columns={['Boxes', ...series.map((s) => s.name)]}
        rows={sizes.map((n, i) => [
          count.format(n),
          ...series.map((s) => count.format(s.values[i] ?? 0)),
        ])}
      />
    </section>
  )
}
