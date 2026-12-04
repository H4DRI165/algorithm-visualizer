import type { Zone } from '../../game/views/zones'
import { Box } from './Box'
import type { BoxState } from './boxState'
import { ZONE_CLASSES, ZONE_LABELS } from './zoneStyle'

interface BoardProps {
  values: readonly number[]
  states?: readonly BoxState[]
  pointers?: Readonly<Record<string, number>>
  zones?: readonly (Zone | undefined)[]
  target?: number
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

export function Board({
  values,
  states = [],
  pointers,
  zones,
  target,
}: BoardProps) {
  const labels = pointerLabels(pointers)
  const maxValue = Math.max(1, ...values)
  const hasZones = zones?.some((z) => z !== undefined) ?? false
  return (
    <div className="flex flex-col gap-2">
      {target !== undefined && (
        <p className="text-center text-sm text-slate-300">
          Target:{' '}
          <strong className="rounded-md border border-sky-400 bg-sky-500/20 px-2.5 py-0.5 text-sky-100">
            {target}
          </strong>
        </p>
      )}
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
            zone={zones?.[i]}
            maxValue={maxValue}
          />
        ))}
      </div>
      {hasZones && (
        <p className="flex justify-center gap-4 text-xs text-slate-300">
          {(['left', 'right'] as const).map((zone) => (
            <span key={zone} className="flex items-center gap-1">
              <span
                aria-hidden="true"
                className={`h-1 w-4 rounded-full ${ZONE_CLASSES[zone]}`}
              />
              {ZONE_LABELS[zone]}
            </span>
          ))}
        </p>
      )}
    </div>
  )
}
