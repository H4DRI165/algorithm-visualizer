import type { Order, SortStep } from '../types'
import { at, isOutOfOrder } from '../utils'

export function mergeSort(
  input: readonly number[],
  opts: { order: Order } = { order: 'asc' },
): SortStep[] {
  const { order } = opts
  const arr = [...input]
  const steps: SortStep[] = []
  const stack: string[] = []
  const word = order === 'asc' ? 'smaller' : 'larger'

  function emit(step: SortStep): void {
    steps.push({ ...step, stack: [...stack] })
  }

  function merge(lo: number, mid: number, hi: number): void {
    const merged: number[] = []
    let i = lo
    let j = mid + 1

    while (i <= mid && j <= hi) {
      const a = at(arr, i)
      const b = at(arr, j)
      // Equal values take the left one first, so the sort stays stable.
      const right = isOutOfOrder(a, b, order)
      emit({
        type: 'compare',
        anchor: 'compare',
        indices: [i, j],
        msg: `Compare ${a} and ${b}`,
        take: right
          ? {
              side: 'right',
              msg: `${b} is ${word} than ${a}, so it goes first. Take the right box`,
            }
          : {
              side: 'left',
              msg: `${a} is ${word} than ${b} or equal to it, so it goes first. Take the left box`,
            },
        ptr: { i, j },
        vars: { lo, mid, hi, i, j },
      })

      if (right) {
        merged.push(b)
        j++
      } else {
        merged.push(a)
        i++
      }
    }
    while (i <= mid) {
      merged.push(at(arr, i))
      i++
    }
    while (j <= hi) {
      merged.push(at(arr, j))
      j++
    }

    // The merged piece is copied back only now, so the compared boxes
    // always showed the values being compared.
    for (let k = 0; k < merged.length; k++) {
      const value = at(merged, k)
      arr[lo + k] = value
      emit({
        type: 'write',
        anchor: 'write',
        index: lo + k,
        value,
        msg: `Write ${value} at position ${lo + k + 1}`,
        vars: { lo, mid, hi, k },
      })
    }
  }

  function sort(lo: number, hi: number): void {
    if (lo >= hi) return
    const mid = Math.floor((lo + hi) / 2)
    stack.push(`mergeSort(${lo}, ${hi})`)
    sort(lo, mid)
    sort(mid + 1, hi)
    merge(lo, mid, hi)
    stack.pop()
  }

  sort(0, arr.length - 1)

  // Only the last merge puts every box in its final place.
  arr.forEach((value, index) => {
    emit({
      type: 'sorted',
      anchor: 'sorted',
      index,
      msg: `${value} is now in its final place`,
    })
  })

  return steps
}
