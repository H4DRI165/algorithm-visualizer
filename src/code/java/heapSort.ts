import type { Order } from '../../algorithms/types'
import type { CodeListing } from '../listing'

export function getHeapSortJavaListing(order: Order): CodeListing {
  const op = order === 'asc' ? '>' : '<'
  return {
    lines: [
      'static void heapSort(int[] arr) {',
      '    int n = arr.length;',
      '    for (int start = n / 2 - 1; start >= 0; start--) {',
      '        siftDown(arr, start, n);',
      '    }',
      '    for (int end = n - 1; end > 0; end--) {',
      '        int temp = arr[0];',
      '        arr[0] = arr[end];',
      '        arr[end] = temp;',
      '        // arr[end] is now in its final place',
      '        siftDown(arr, 0, end);',
      '    }',
      '    // the last box is now in its final place',
      '}',
      '',
      'static void siftDown(int[] arr, int root, int end) {',
      '    int i = root;',
      '    while (2 * i + 1 < end) {',
      '        int big = 2 * i + 1;',
      `        if (big + 1 < end && arr[big + 1] ${op} arr[big]) {`,
      '            big++;',
      '        }',
      `        if (arr[big] ${op} arr[i]) {`,
      '            int temp = arr[i];',
      '            arr[i] = arr[big];',
      '            arr[big] = temp;',
      '            i = big;',
      '        } else {',
      '            break;',
      '        }',
      '    }',
      '}',
    ],
    anchors: {
      compareChild: 20,
      compare: 23,
      swap: 24,
      extract: 7,
      sorted: 10,
      done: 13,
    },
  }
}
