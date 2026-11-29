import type { Order } from '../../algorithms/types'
import type { CodeListing } from '../listing'

export function getMergeSortPythonListing(order: Order): CodeListing {
  const op = order === 'asc' ? '<=' : '>='
  return {
    lines: [
      'def merge_sort(arr, lo=0, hi=None):',
      '    if hi is None:',
      '        hi = len(arr) - 1',
      '    if lo >= hi:',
      '        return arr',
      '    mid = (lo + hi) // 2',
      '    merge_sort(arr, lo, mid)',
      '    merge_sort(arr, mid + 1, hi)',
      '    merged = []',
      '    i, j = lo, mid + 1',
      '    while i <= mid and j <= hi:',
      `        if arr[i] ${op} arr[j]:`,
      '            merged.append(arr[i])',
      '            i += 1',
      '        else:',
      '            merged.append(arr[j])',
      '            j += 1',
      '    merged.extend(arr[i:mid + 1])',
      '    merged.extend(arr[j:hi + 1])',
      '    for k, value in enumerate(merged):',
      '        arr[lo + k] = value',
      '    # arr[lo..hi] is now sorted',
      '    return arr',
    ],
    anchors: { compare: 12, write: 21, sorted: 22 },
  }
}
