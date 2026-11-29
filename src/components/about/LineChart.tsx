import type { Series } from '../../game/core/stats'
import { Marker } from './Legend'
import { styleFor } from './palette'

interface LineChartProps {
  sizes: readonly number[]
  series: readonly Series[]
  label: string
}

const W = 600
const H = 320
const LEFT = 48
const RIGHT = 20
const TOP = 16
const BOTTOM = 44

export function LineChart({ sizes, series, label }: LineChartProps) {
  const plotW = W - LEFT - RIGHT
  const plotH = H - TOP - BOTTOM
  const max = Math.max(1, ...series.flatMap((s) => s.values))
  const yMax = Math.max(20, Math.ceil(max / 20) * 20)

  const x = (i: number) =>
    LEFT + (sizes.length <= 1 ? 0 : (i * plotW) / (sizes.length - 1))
  const y = (v: number) => TOP + plotH - (v / yMax) * plotH
  const ticks = [0, 1, 2, 3, 4].map((k) => (k * yMax) / 4)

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
            y1={y(t)}
            y2={y(t)}
            stroke="#334155"
            strokeWidth={1}
          />
          <text
            x={LEFT - 8}
            y={y(t) + 4}
            textAnchor="end"
            fontSize={11}
            fill="currentColor"
          >
            {t}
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
          {n}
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
        Operations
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
