import type { Order } from '../algorithms/types'
import type { CodeListing } from './listing'

export function getQuickSortListing(order: Order): CodeListing {
  const op = order === 'asc' ? '<' : '>'
  return {
    lines: [
      'function quickSort(arr: number[], lo = 0, hi = arr.length - 1): number[] {',
      '  if (lo >= hi) return arr;',
      '  const pivot = arr[hi];',
      '  let i = lo;',
      '  for (let j = lo; j < hi; j++) {',
      `    if (arr[j] ${op} pivot) {`,
      '      [arr[i], arr[j]] = [arr[j], arr[i]];',
      '      i++;',
      '    }',
      '  }',
      '  [arr[i], arr[hi]] = [arr[hi], arr[i]];',
      '  // arr[i] is now in its final place',
      '  quickSort(arr, lo, i - 1);',
      '  quickSort(arr, i + 1, hi);',
      '  return arr;',
      '}',
    ],
    anchors: { start: 3, compare: 6, swap: 7, place: 11, sorted: 12 },
  }
}
