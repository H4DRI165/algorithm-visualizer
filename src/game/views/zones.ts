import type { SortStep } from '../../algorithms/types'

export type Zone = 'left' | 'right'

/**
 * Quick sort only: which side of the pivot each box is on so far.
 * Boxes before `i` already moved to the left. Boxes from `i` up to `j` were
 * checked and stay on the right. Other boxes have no zone yet.
 * Other sorts give `undefined`, so no bars are drawn.
 */
export function zonesFor(
  step: SortStep | undefined,
  size: number,
): (Zone | undefined)[] | undefined {
  const vars = step?.vars
  if (!step || !vars || step.ptr?.pivot === undefined) return undefined
  const { lo, hi, i } = vars
  if (lo === undefined || hi === undefined || i === undefined) return undefined
  const j = vars.j ?? hi
  return Array.from({ length: size }, (_, k): Zone | undefined => {
    if (k >= lo && k < i) return 'left'
    if (k >= i && k < j) return 'right'
    return undefined
  })
}
