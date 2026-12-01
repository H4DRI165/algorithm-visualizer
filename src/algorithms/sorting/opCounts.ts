import type { Order } from '../types'
import { at, isOutOfOrder } from '../utils'

/**
 * Fast operation counters (comparisons + swaps + writes). Each one follows its
 * step generator exactly but builds no steps, so lists of 1000 boxes stay
 * cheap. opCounts.test.ts proves they match countWork(run(input)).
 */
export type OpCounter = (input: readonly number[], order: Order) => number

function bubble(input: readonly number[], order: Order): number {
  const arr = [...input]
  const n = arr.length
  let ops = 0
  for (let i = 0; i < n; i++) {
    for (let j = 0; j < n - i - 1; j++) {
      const a = at(arr, j)
      const b = at(arr, j + 1)
      ops++
      if (isOutOfOrder(a, b, order)) {
        arr[j] = b
        arr[j + 1] = a
        ops++
      }
    }
  }
  return ops
}

function selection(input: readonly number[], order: Order): number {
  const arr = [...input]
  const n = arr.length
  let ops = 0
  for (let i = 0; i < n - 1; i++) {
    let min = i
    for (let j = i + 1; j < n; j++) {
      ops++
      if (isOutOfOrder(at(arr, min), at(arr, j), order)) min = j
    }
    if (min !== i) {
      const a = at(arr, i)
      const b = at(arr, min)
      arr[i] = b
      arr[min] = a
      ops++
    }
  }
  return ops
}

function insertion(input: readonly number[], order: Order): number {
  const arr = [...input]
  let ops = 0
  for (let i = 1; i < arr.length; i++) {
    let j = i
    while (j > 0) {
      const a = at(arr, j - 1)
      const b = at(arr, j)
      ops++
      if (!isOutOfOrder(a, b, order)) break
      arr[j - 1] = b
      arr[j] = a
      ops++
      j--
    }
  }
  return ops
}

function merge(input: readonly number[], order: Order): number {
  const arr = [...input]
  let ops = 0

  function mergeRange(lo: number, mid: number, hi: number): void {
    const merged: number[] = []
    let i = lo
    let j = mid + 1
    while (i <= mid && j <= hi) {
      const a = at(arr, i)
      const b = at(arr, j)
      ops++
      if (isOutOfOrder(a, b, order)) {
        merged.push(b)
        j++
      } else {
        merged.push(a)
        i++
      }
    }
    while (i <= mid) merged.push(at(arr, i++))
    while (j <= hi) merged.push(at(arr, j++))
    for (let k = 0; k < merged.length; k++) {
      arr[lo + k] = at(merged, k)
      ops++
    }
  }

  function sort(lo: number, hi: number): void {
    if (lo >= hi) return
    const mid = Math.floor((lo + hi) / 2)
    sort(lo, mid)
    sort(mid + 1, hi)
    mergeRange(lo, mid, hi)
  }

  sort(0, arr.length - 1)
  return ops
}

function quick(input: readonly number[], order: Order): number {
  const arr = [...input]
  let ops = 0

  function partition(lo: number, hi: number): number {
    const pivot = at(arr, hi)
    let i = lo
    for (let j = lo; j < hi; j++) {
      const value = at(arr, j)
      ops++
      if (isOutOfOrder(pivot, value, order)) {
        if (i !== j) {
          arr[j] = at(arr, i)
          arr[i] = value
          ops++
        }
        i++
      }
    }
    const other = at(arr, i)
    if (other !== pivot) {
      arr[i] = pivot
      arr[hi] = other
      ops++
    }
    return i
  }

  function sort(lo: number, hi: number): void {
    if (lo >= hi) return
    const p = partition(lo, hi)
    sort(lo, p - 1)
    sort(p + 1, hi)
  }

  sort(0, arr.length - 1)
  return ops
}

function heap(input: readonly number[], order: Order): number {
  const arr = [...input]
  const n = arr.length
  let ops = 0

  function siftDown(root: number, end: number): void {
    let i = root
    while (2 * i + 1 < end) {
      let big = 2 * i + 1
      if (big + 1 < end) {
        ops++
        if (isOutOfOrder(at(arr, big + 1), at(arr, big), order)) big++
      }
      const parent = at(arr, i)
      const child = at(arr, big)
      ops++
      if (!isOutOfOrder(child, parent, order)) break
      arr[i] = child
      arr[big] = parent
      ops++
      i = big
    }
  }

  for (let start = Math.floor(n / 2) - 1; start >= 0; start--) {
    siftDown(start, n)
  }
  for (let end = n - 1; end > 0; end--) {
    const top = at(arr, 0)
    const last = at(arr, end)
    if (top !== last) {
      arr[0] = last
      arr[end] = top
      ops++
    }
    siftDown(0, end)
  }
  return ops
}

/** One counter per sort id. A new sort must add its counter here. */
export const opCounters: Record<string, OpCounter> = {
  'bubble-sort': bubble,
  'selection-sort': selection,
  'insertion-sort': insertion,
  'merge-sort': merge,
  'quick-sort': quick,
  'heap-sort': heap,
}
