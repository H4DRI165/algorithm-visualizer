import type { Series } from '../../game/core/stats'
import { Marker } from './Legend'
import { styleFor } from './palette'

export type ChartScale = 'linear' | 'log'

interface LineChartProps {
  sizes: readonly number[]
  series: readonly Series[]
  label: string
  scale?: ChartScale
}

const W = 600
const H = 320
const LEFT = 56
const RIGHT = 20
const TOP = 16
const BOTTOM = 44

const compact = new Intl.NumberFormat('en', { notation: 'compact' })
const full = new Intl.NumberFormat('en-US')

interface Axis {
  ticks: number[]
  y: (value: number) => number
}

function niceStep(raw: number): number {
  const pow = 10 ** Math.floor(Math.log10(raw))
  const f = raw / pow
  return (f <= 1 ? 1 : f <= 2 ? 2 : f <= 5 ? 5 : 10) * pow
}

function linearAxis(max: number, plotH: number): Axis {
  const step = niceStep(Math.max(max, 1) / 4)
  const top = Math.ceil(Math.max(max, 1) / step) * step
  const ticks = Array.from(
    { length: Math.round(top / step) + 1 },
    (_, k) => k * step,
  )
  return { ticks, y: (v) => TOP + plotH - (v / top) * plotH }
}

function logAxis(min: number, max: number, plotH: number): Axis {
  const lo = Math.floor(Math.log10(Math.max(min, 1)))
  const hi = Math.max(Math.ceil(Math.log10(Math.max(max, 1))), lo + 1)
  const ticks = Array.from({ length: hi - lo + 1 }, (_, k) => 10 ** (lo + k))
  return {
    ticks,
    y: (v) =>
      TOP +
      plotH -
      ((Math.log10(Math.max(v, 10 ** lo)) - lo) / (hi - lo)) * plotH,
  }
}

export function LineChart({
  sizes,
  series,
  label,
  scale = 'linear',
}: LineChartProps) {
  const plotW = W - LEFT - RIGHT
  const plotH = H - TOP - BOTTOM
  const all = series.flatMap((s) => s.values)
  const max = Math.max(1, ...all)
  const positive = all.filter((v) => v > 0)
  const min = positive.length > 0 ? Math.min(...positive) : 1

  const { ticks, y } =
    scale === 'log' ? logAxis(min, max, plotH) : linearAxis(max, plotH)
  const x = (i: number) =>
    LEFT + (sizes.length <= 1 ? 0 : (i * plotW) / (sizes.length - 1))

  return (
    <svg
      role="img"
      aria-label={label}
      viewBox={`0 0 ${W} ${H}`}
      className="w-full text-slate-300"
    >
      {ticks.map((t) => (
        <g key={t}>
          <line
            x1={LEFT}
            x2={W - RIGHT}
            y1={y(Math.max(t, 1))}
            y2={y(Math.max(t, 1))}
            stroke="#334155"
            strokeWidth={1}
          />
          <text
            x={LEFT - 8}
            y={y(Math.max(t, 1)) + 4}
            textAnchor="end"
            fontSize={11}
            fill="currentColor"
          >
            {compact.format(t)}
          </text>
        </g>
      ))}

      {sizes.map((n, i) => (
        <text
          key={n}
          x={x(i)}
          y={H - BOTTOM + 18}
          textAnchor="middle"
          fontSize={11}
          fill="currentColor"
        >
          {full.format(n)}
        </text>
      ))}
      <text
        x={LEFT + plotW / 2}
        y={H - 6}
        textAnchor="middle"
        fontSize={12}
        fill="currentColor"
      >
        Number of boxes
      </text>
      <text
        x={14}
        y={TOP + plotH / 2}
        textAnchor="middle"
        fontSize={12}
        fill="currentColor"
        transform={`rotate(-90 14 ${TOP + plotH / 2})`}
      >
        {scale === 'log' ? 'Operations (log scale)' : 'Operations'}
      </text>

      {series.map((s) => {
        const { color, shape } = styleFor(s.id)
        return (
          <g key={s.id}>
            <polyline
              points={s.values.map((v, i) => `${x(i)},${y(v)}`).join(' ')}
              fill="none"
              stroke={color}
              strokeWidth={2.5}
              strokeLinejoin="round"
            />
            {s.values.map((v, i) => (
              <Marker key={i} shape={shape} x={x(i)} y={y(v)} color={color} />
            ))}
          </g>
        )
      })}
    </svg>
  )
}
