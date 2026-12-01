import type { Order, SortStep } from '../types'
import { at, isOutOfOrder } from '../utils'

export function quickSort(
  input: readonly number[],
  opts: { order: Order } = { order: 'asc' },
): SortStep[] {
  const { order } = opts
  const arr = [...input]
  const steps: SortStep[] = []
  const stack: string[] = []
  const comparative = order === 'asc' ? 'smaller' : 'larger'

  function emit(step: SortStep): void {
    steps.push({ ...step, stack: [...stack] })
  }

  function markSorted(index: number): void {
    emit({
      type: 'sorted',
      anchor: 'sorted',
      index,
      msg: `${at(arr, index)} is now in its final place`,
    })
  }

  /** Puts the pivot (the last box) in its final place and returns where. */
  function partition(lo: number, hi: number): number {
    const pivot = at(arr, hi)
    emit({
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
      emit({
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
          emit({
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
      emit({
        type: 'swap',
        anchor: 'place',
        indices: [i, hi],
        msg: `Swap the pivot ${pivot} into position ${i + 1}`,
        ptr: { i, pivot: hi },
        vars: { lo, hi, i },
      })
    }

    markSorted(i)
    return i
  }

  function sort(lo: number, hi: number): void {
    if (lo > hi) return
    stack.push(`quickSort(${lo}, ${hi})`)
    if (lo === hi) {
      markSorted(lo)
    } else {
      const p = partition(lo, hi)
      sort(lo, p - 1)
      sort(p + 1, hi)
    }
    stack.pop()
  }

  sort(0, arr.length - 1)
  return steps
}
