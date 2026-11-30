import type { Order } from '../../algorithms/types'
import type { CodeListing } from '../listing'

export function getHeapSortPythonListing(order: Order): CodeListing {
  const op = order === 'asc' ? '>' : '<'
  return {
    lines: [
      'def heap_sort(arr):',
      '    n = len(arr)',
      '    for start in range(n // 2 - 1, -1, -1):',
      '        sift_down(arr, start, n)',
      '    for end in range(n - 1, 0, -1):',
      '        arr[0], arr[end] = arr[end], arr[0]',
      '        # arr[end] is now in its final place',
      '        sift_down(arr, 0, end)',
      '    return arr',
      '',
      'def sift_down(arr, root, end):',
      '    i = root',
      '    while 2 * i + 1 < end:',
      '        big = 2 * i + 1',
      `        if big + 1 < end and arr[big + 1] ${op} arr[big]:`,
      '            big += 1',
      `        if arr[big] ${op} arr[i]:`,
      '            arr[i], arr[big] = arr[big], arr[i]',
      '            i = big',
      '        else:',
      '            break',
    ],
    anchors: {
      compareChild: 15,
      compare: 17,
      swap: 18,
      extract: 6,
      sorted: 7,
      done: 9,
    },
  }
}
