import type { Order, SortStep } from '../types'
import { at, isOutOfOrder } from '../utils'

export function heapSort(
  input: readonly number[],
  opts: { order: Order } = { order: 'asc' },
): SortStep[] {
  const { order } = opts
  const arr = [...input]
  const n = arr.length
  const steps: SortStep[] = []
  // "Bigger" means later in the final order: larger when ascending.
  const bigger = order === 'asc' ? 'bigger' : 'smaller'

  /** Moves the box at `root` down the heap (the first `end` boxes) until it fits. */
  function siftDown(root: number, end: number): void {
    let i = root
    while (2 * i + 1 < end) {
      let big = 2 * i + 1
      const hasRight = big + 1 < end

      if (hasRight) {
        const left = at(arr, big)
        const right = at(arr, big + 1)
        const pickRight = isOutOfOrder(right, left, order)
        steps.push({
          type: 'compare',
          anchor: 'compareChild',
          indices: [big, big + 1],
          msg: `Compare the children ${left} and ${right}`,
          take: pickRight
            ? {
                side: 'right',
                msg: `${right} is ${bigger} than ${left}, so pick the right child`,
              }
            : {
                side: 'left',
                msg: `${right} is not ${bigger} than ${left}, so pick the left child`,
              },
          ptr: { parent: i, left: big, right: big + 1 },
          vars: { i, big, end },
        })
        if (pickRight) big++
      }

      const parent = at(arr, i)
      const child = at(arr, big)
      steps.push({
        type: 'compare',
        anchor: 'compare',
        indices: [i, big],
        msg: `Compare the parent ${parent} with its ${hasRight ? `${bigger} ` : ''}child ${child}`,
        keepMsg: `${child} is not ${bigger} than ${parent}, so ${parent} stays`,
        ptr: { parent: i, child: big },
        vars: { i, big, end },
      })

      if (!isOutOfOrder(child, parent, order)) break

      arr[i] = child
      arr[big] = parent
      steps.push({
        type: 'swap',
        anchor: 'swap',
        indices: [i, big],
        msg: `${child} is ${bigger} than ${parent}, so swap them`,
        ptr: { parent: i, child: big },
        vars: { i, big, end },
      })
      i = big
    }
  }

  // Phase 1: build the heap, starting from the last parent.
  for (let start = Math.floor(n / 2) - 1; start >= 0; start--) {
    siftDown(start, n)
  }

  // Phase 2: move the top of the heap to the end, then repair the heap.
  for (let end = n - 1; end > 0; end--) {
    const top = at(arr, 0)
    const last = at(arr, end)
    // A swap between equal values changes nothing, so it is skipped.
    if (top !== last) {
      arr[0] = last
      arr[end] = top
      steps.push({
        type: 'swap',
        anchor: 'extract',
        indices: [0, end],
        msg: `Swap the top ${top} into position ${end + 1}`,
        vars: { end },
      })
    }
    steps.push({
      type: 'sorted',
      anchor: 'sorted',
      index: end,
      msg: `${at(arr, end)} is now in its final place`,
      vars: { end },
    })
    siftDown(0, end)
  }

  // The last box is in place once every other box is.
  if (n > 0) {
    steps.push({
      type: 'sorted',
      anchor: 'done',
      index: 0,
      msg: `${at(arr, 0)} is the last box, so it is in its final place`,
    })
  }

  return steps
}
