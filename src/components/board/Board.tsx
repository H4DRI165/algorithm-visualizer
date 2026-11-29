import { Box } from './Box'
import type { BoxState } from './boxState'

interface BoardProps {
  values: readonly number[]
  states?: readonly BoxState[]
  pointers?: Readonly<Record<string, number>>
}

function pointerLabels(
  pointers: BoardProps['pointers'],
): Map<number, string[]> {
  const map = new Map<number, string[]>()
  for (const [name, index] of Object.entries(pointers ?? {})) {
    map.set(index, [...(map.get(index) ?? []), name])
  }
  return map
}

export function Board({ values, states = [], pointers }: BoardProps) {
  const labels = pointerLabels(pointers)
  const maxValue = Math.max(1, ...values)
  return (
    <div
      role="list"
      aria-label="Boxes"
      className="flex items-end justify-center gap-1.5 sm:gap-2"
    >
      {values.map((value, i) => (
        <Box
          key={`${i}-${value}`}
          value={value}
          position={i}
          state={states[i] ?? 'idle'}
          pointer={labels.get(i)?.join(' ')}
          maxValue={maxValue}
        />
      ))}
    </div>
  )
}
