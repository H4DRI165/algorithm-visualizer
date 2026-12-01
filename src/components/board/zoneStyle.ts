import type { Zone } from '../../game/views/zones'

export const ZONE_LABELS: Record<Zone, string> = {
  left: 'left of the pivot',
  right: 'right of the pivot',
}

export const ZONE_CLASSES: Record<Zone, string> = {
  left: 'bg-violet-400',
  right: 'bg-emerald-400',
}
