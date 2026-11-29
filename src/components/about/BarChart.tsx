import type { ShapeRow } from '../../game/core/stats'
import { styleFor } from './palette'

interface BarChartProps {
  rows: readonly ShapeRow[]
  label: string
}

const W = 600
const H = 320
const LEFT = 48
const RIGHT = 12
const TOP = 20
const BOTTOM = 44

export function BarChart({ rows, label }: BarChartProps) {
  const plotW = W - LEFT - RIGHT
  const plotH = H - TOP - BOTTOM
  const max = Math.max(1, ...rows.flatMap((r) => r.values.map((v) => v.value)))
  const yMax = Math.max(20, Math.ceil(max / 20) * 20)
  const y = (v: number) => TOP + plotH - (v / yMax) * plotH
  const ticks = [0, 1, 2, 3, 4].map((k) => (k * yMax) / 4)

  const groupW = rows.length === 0 ? plotW : plotW / rows.length
  const bars = rows[0]?.values.length ?? 1
  const barW = Math.min(30, (groupW - 24) / bars)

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

      {rows.map((row, g) => {
        const start = LEFT + g * groupW + (groupW - barW * bars) / 2
        return (
          <g key={row.preset}>
            {row.values.map((v, b) => (
              <g key={v.id}>
                <rect
                  x={start + b * barW}
                  y={y(v.value)}
                  width={barW - 3}
                  height={Math.max(0, TOP + plotH - y(v.value))}
                  rx={3}
                  fill={styleFor(v.id).color}
                />
                <text
                  x={start + b * barW + (barW - 3) / 2}
                  y={y(v.value) - 5}
                  textAnchor="middle"
                  fontSize={10}
                  fill="currentColor"
                >
                  {v.value}
                </text>
              </g>
            ))}
            <text
              x={LEFT + g * groupW + groupW / 2}
              y={H - BOTTOM + 18}
              textAnchor="middle"
              fontSize={11}
              fill="currentColor"
            >
              {row.label}
            </text>
          </g>
        )
      })}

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
    </svg>
  )
}
