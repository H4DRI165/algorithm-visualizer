import type { Order, SortStep } from '../types'
import { at, isOutOfOrder } from '../utils'

export function quickSort(
  input: readonly number[],
  opts: { order: Order } = { order: 'asc' },
): SortStep[] {
  const { order } = opts
  const arr = [...input]
  const steps: SortStep[] = []
  const comparative = order === 'asc' ? 'smaller' : 'larger'

  function markSorted(index: number): void {
    steps.push({
      type: 'sorted',
      anchor: 'sorted',
      index,
      msg: `${at(arr, index)} is now in its final place`,
    })
  }

  function sort(lo: number, hi: number): void {
    if (lo > hi) return
    if (lo === hi) {
      markSorted(lo)
      return
    }

    const pivot = at(arr, hi)
    steps.push({
      type: 'select',
      anchor: 'start',
      index: hi,
      msg: `Pick ${pivot} as the pivot`,
      ptr: { pivot: hi },
      vars: { lo, hi },
    })

    // Boxes before `i` are already on the pivot's near side.
    let i = lo
    for (let j = lo; j < hi; j++) {
      const value = at(arr, j)
      const toLeft = isOutOfOrder(pivot, value, order)
      steps.push({
        type: 'compare',
        anchor: 'compare',
        indices: [j, hi],
        msg: `Compare ${value} with the pivot ${pivot}`,
        partition: toLeft
          ? {
              move: true,
              msg: `${value} is ${comparative} than the pivot ${pivot}, so it belongs on the left`,
            }
          : {
              move: false,
              msg: `${value} is not ${comparative} than the pivot ${pivot}, so it stays on the right`,
            },
        ptr: { i, j, pivot: hi },
        vars: { lo, hi, i, j },
      })

      if (toLeft) {
        // Here the box at `i` holds the other side, so the values differ.
        if (i !== j) {
          arr[j] = at(arr, i)
          arr[i] = value
          steps.push({
            type: 'swap',
            anchor: 'swap',
            indices: [i, j],
            msg: `${value} is ${comparative} than the pivot, so swap it into position ${i + 1}`,
            ptr: { i, j, pivot: hi },
            vars: { lo, hi, i, j },
          })
        }
        i++
      }
    }

    // A swap between equal values changes nothing, so it is skipped.
    const other = at(arr, i)
    if (other !== pivot) {
      arr[i] = pivot
      arr[hi] = other
      steps.push({
        type: 'swap',
        anchor: 'place',
        indices: [i, hi],
        msg: `Swap the pivot ${pivot} into position ${i + 1}`,
        ptr: { i, pivot: hi },
        vars: { lo, hi, i },
      })
    }

    markSorted(i)
    sort(lo, i - 1)
    sort(i + 1, hi)
  }

  sort(0, arr.length - 1)
  return steps
}
