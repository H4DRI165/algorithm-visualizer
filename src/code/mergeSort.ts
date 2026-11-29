import type { Order } from '../algorithms/types'
import type { CodeListing } from './listing'

export function getMergeSortListing(order: Order): CodeListing {
  const op = order === 'asc' ? '<=' : '>='
  return {
    lines: [
      'function mergeSort(arr: number[], lo = 0, hi = arr.length - 1): number[] {',
      '  if (lo >= hi) return arr;',
      '  const mid = Math.floor((lo + hi) / 2);',
      '  mergeSort(arr, lo, mid);',
      '  mergeSort(arr, mid + 1, hi);',
      '  const merged: number[] = [];',
      '  let i = lo;',
      '  let j = mid + 1;',
      '  while (i <= mid && j <= hi) {',
      `    if (arr[i] ${op} arr[j]) {`,
      '      merged.push(arr[i++]);',
      '    } else {',
      '      merged.push(arr[j++]);',
      '    }',
      '  }',
      '  while (i <= mid) merged.push(arr[i++]);',
      '  while (j <= hi) merged.push(arr[j++]);',
      '  for (let k = 0; k < merged.length; k++) {',
      '    arr[lo + k] = merged[k];',
      '  }',
      '  // arr[lo..hi] is now sorted',
      '  return arr;',
      '}',
    ],
    anchors: { compare: 10, write: 19, sorted: 21 },
  }
}
