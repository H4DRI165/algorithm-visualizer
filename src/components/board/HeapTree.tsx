import type { BoxState } from './boxState'

interface HeapTreeProps {
  values: readonly number[]
  states?: readonly BoxState[]
  pointers?: Readonly<Record<string, number>>
}

const W = 400
const ROW = 62
const R = 18

const FILL: Record<BoxState, string> = {
  idle: '#334155',
  comparing: '#fbbf24',
  swapping: '#fbbf24',
  sorted: '#1e293b',
  selected: '#334155',
  writing: '#34d399',
  discarded: '#0f172a',
  found: '#34d399',
}

const STROKE: Record<BoxState, string> = {
  idle: '#64748b',
  comparing: '#fcd34d',
  swapping: '#fcd34d',
  sorted: '#334155',
  selected: '#7dd3fc',
  writing: '#6ee7b7',
  discarded: '#1e293b',
  found: '#6ee7b7',
}

function textColor(state: BoxState): string {
  if (
    state === 'comparing' ||
    state === 'swapping' ||
    state === 'writing' ||
    state === 'found'
  ) {
    return '#0f172a'
  }
  return state === 'sorted' || state === 'discarded' ? '#64748b' : '#f1f5f9'
}

function place(i: number): { x: number; y: number } {
  const level = Math.floor(Math.log2(i + 1))
  const slots = 2 ** level
  const pos = i - (slots - 1)
  return { x: ((pos + 0.5) / slots) * W, y: level * ROW + R + 4 }
}

/** The same boxes drawn as a heap: box i has children 2i+1 and 2i+2. */
export function HeapTree({ values, states = [], pointers }: HeapTreeProps) {
  if (values.length === 0) return null

  const levels = Math.floor(Math.log2(values.length)) + 1
  const height = levels * ROW
  const names = new Map<number, string>()
  for (const [name, index] of Object.entries(pointers ?? {})) {
    names.set(index, [names.get(index), name].filter(Boolean).join(' '))
  }

  return (
    <figure aria-hidden="true" className="flex flex-col items-center gap-1">
      <svg
        viewBox={`0 0 ${W} ${height}`}
        className="w-full max-w-md"
        data-testid="heap-tree"
      >
        {values.map((_, i) => {
          if (i === 0) return null
          const a = place(Math.floor((i - 1) / 2))
          const b = place(i)
          return (
            <line
              key={`edge-${i}`}
              x1={a.x}
              y1={a.y}
              x2={b.x}
              y2={b.y}
              stroke="#475569"
              strokeWidth={2}
            />
          )
        })}
        {values.map((value, i) => {
          const { x, y } = place(i)
          const state = states[i] ?? 'idle'
          const name = names.get(i)
          return (
            <g key={`node-${i}`}>
              <circle
                cx={x}
                cy={y}
                r={R}
                fill={FILL[state]}
                stroke={STROKE[state]}
                strokeWidth={3}
              />
              <text
                x={x}
                y={y + 5}
                textAnchor="middle"
                fontSize={14}
                fontWeight={700}
                fill={textColor(state)}
              >
                {value}
              </text>
              {name && (
                <text
                  x={x}
                  y={y + R + 12}
                  textAnchor="middle"
                  fontSize={10}
                  fontWeight={600}
                  fill="#fcd34d"
                >
                  {name}
                </text>
              )}
            </g>
          )
        })}
      </svg>
      <figcaption className="text-xs text-slate-400">
        The same boxes as a tree. Each box has two children below it.
      </figcaption>
    </figure>
  )
}
