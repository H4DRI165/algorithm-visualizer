import type { Order } from '../../algorithms/types'
import type { CodeListing } from '../listing'

export function getQuickSortPythonListing(order: Order): CodeListing {
  const op = order === 'asc' ? '<' : '>'
  return {
    lines: [
      'def quick_sort(arr, lo=0, hi=None):',
      '    if hi is None:',
      '        hi = len(arr) - 1',
      '    if lo >= hi:',
      '        return arr',
      '    pivot = arr[hi]',
      '    i = lo',
      '    for j in range(lo, hi):',
      `        if arr[j] ${op} pivot:`,
      '            arr[i], arr[j] = arr[j], arr[i]',
      '            i += 1',
      '    arr[i], arr[hi] = arr[hi], arr[i]',
      '    # arr[i] is now in its final place',
      '    quick_sort(arr, lo, i - 1)',
      '    quick_sort(arr, i + 1, hi)',
      '    return arr',
    ],
    anchors: { start: 6, compare: 9, swap: 10, place: 12, sorted: 13 },
  }
}
