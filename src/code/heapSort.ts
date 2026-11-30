import type { Order } from '../algorithms/types'
import type { CodeListing } from './listing'

export function getHeapSortListing(order: Order): CodeListing {
  const op = order === 'asc' ? '>' : '<'
  return {
    lines: [
      'function heapSort(arr: number[]): number[] {',
      '  const n = arr.length;',
      '  for (let start = Math.floor(n / 2) - 1; start >= 0; start--) {',
      '    siftDown(arr, start, n);',
      '  }',
      '  for (let end = n - 1; end > 0; end--) {',
      '    [arr[0], arr[end]] = [arr[end], arr[0]];',
      '    // arr[end] is now in its final place',
      '    siftDown(arr, 0, end);',
      '  }',
      '  return arr;',
      '}',
      '',
      'function siftDown(arr: number[], root: number, end: number): void {',
      '  let i = root;',
      '  while (2 * i + 1 < end) {',
      '    let big = 2 * i + 1;',
      `    if (big + 1 < end && arr[big + 1] ${op} arr[big]) {`,
      '      big++;',
      '    }',
      `    if (arr[big] ${op} arr[i]) {`,
      '      [arr[i], arr[big]] = [arr[big], arr[i]];',
      '      i = big;',
      '    } else {',
      '      break;',
      '    }',
      '  }',
      '}',
    ],
    anchors: {
      compareChild: 18,
      compare: 21,
      swap: 22,
      extract: 7,
      sorted: 8,
      done: 11,
    },
  }
}
