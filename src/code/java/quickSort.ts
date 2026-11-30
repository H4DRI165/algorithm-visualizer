import type { Order } from '../../algorithms/types'
import type { CodeListing } from '../listing'

export function getQuickSortJavaListing(order: Order): CodeListing {
  const op = order === 'asc' ? '<' : '>'
  return {
    lines: [
      'static void quickSort(int[] arr, int lo, int hi) {',
      '    if (lo >= hi) return;',
      '    int pivot = arr[hi];',
      '    int i = lo;',
      '    for (int j = lo; j < hi; j++) {',
      `        if (arr[j] ${op} pivot) {`,
      '            int temp = arr[i];',
      '            arr[i] = arr[j];',
      '            arr[j] = temp;',
      '            i++;',
      '        }',
      '    }',
      '    int temp = arr[i];',
      '    arr[i] = arr[hi];',
      '    arr[hi] = temp;',
      '    // arr[i] is now in its final place',
      '    quickSort(arr, lo, i - 1);',
      '    quickSort(arr, i + 1, hi);',
      '}',
    ],
    anchors: { start: 3, compare: 6, swap: 7, place: 13, sorted: 16 },
  }
}
