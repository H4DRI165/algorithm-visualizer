import type { Order } from '../../algorithms/types'
import type { CodeListing } from '../listing'

export function getMergeSortJavaListing(order: Order): CodeListing {
  const op = order === 'asc' ? '<=' : '>='
  return {
    lines: [
      'static void mergeSort(int[] arr, int lo, int hi) {',
      '    if (lo >= hi) return;',
      '    int mid = (lo + hi) / 2;',
      '    mergeSort(arr, lo, mid);',
      '    mergeSort(arr, mid + 1, hi);',
      '    int[] merged = new int[hi - lo + 1];',
      '    int i = lo, j = mid + 1, m = 0;',
      '    while (i <= mid && j <= hi) {',
      `        if (arr[i] ${op} arr[j]) {`,
      '            merged[m++] = arr[i++];',
      '        } else {',
      '            merged[m++] = arr[j++];',
      '        }',
      '    }',
      '    while (i <= mid) merged[m++] = arr[i++];',
      '    while (j <= hi) merged[m++] = arr[j++];',
      '    for (int k = 0; k < merged.length; k++) {',
      '        arr[lo + k] = merged[k];',
      '    }',
      '    // arr[lo..hi] is now sorted',
      '}',
    ],
    anchors: { compare: 9, write: 18, sorted: 20 },
  }
}
