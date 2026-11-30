import { styleFor, type Shape } from './palette'

export function Marker({
  shape,
  x,
  y,
  color,
}: {
  shape: Shape
  x: number
  y: number
  color: string
}) {
  if (shape === 'square') {
    return <rect x={x - 4} y={y - 4} width={8} height={8} fill={color} />
  }
  if (shape === 'triangle') {
    return (
      <polygon
        points={`${x},${y - 5} ${x + 5},${y + 4} ${x - 5},${y + 4}`}
        fill={color}
      />
    )
  }
  if (shape === 'diamond') {
    return (
      <polygon
        points={`${x},${y - 5.5} ${x + 5.5},${y} ${x},${y + 5.5} ${x - 5.5},${y}`}
        fill={color}
      />
    )
  }
  if (shape === 'cross') {
    return (
      <path
        d={`M ${x - 1.8} ${y - 5.5} h3.6 v3.7 h3.7 v3.6 h-3.7 v3.7 h-3.6 v-3.7 h-3.7 v-3.6 h3.7 z`}
        fill={color}
      />
    )
  }
  if (shape === 'hexagon') {
    return (
      <polygon
        points={`${x - 5.5},${y} ${x - 2.75},${y - 4.8} ${x + 2.75},${y - 4.8} ${x + 5.5},${y} ${x + 2.75},${y + 4.8} ${x - 2.75},${y + 4.8}`}
        fill={color}
      />
    )
  }

  return <circle cx={x} cy={y} r={4.5} fill={color} />
}

interface LegendProps {
  items: readonly { id: string; name: string }[]
}

export function Legend({ items }: LegendProps) {
  return (
    <ul className="flex flex-wrap gap-x-5 gap-y-1 text-sm text-slate-200">
      {items.map((item) => {
        const { color, shape } = styleFor(item.id)
        return (
          <li key={item.id} className="flex items-center gap-2">
            <svg aria-hidden="true" width={14} height={14} viewBox="0 0 14 14">
              <Marker shape={shape} x={7} y={7} color={color} />
            </svg>
            {item.name}
          </li>
        )
      })}
    </ul>
  )
}
