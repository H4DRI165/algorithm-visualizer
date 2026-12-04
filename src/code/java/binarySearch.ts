import type { CodeListing } from '../listing'

export function getBinarySearchJavaListing(): CodeListing {
  return {
    lines: [
      'static int binarySearch(int[] arr, int target) {',
      '  int lo = 0;',
      '  int hi = arr.length - 1;',
      '  while (lo <= hi) {',
      '    int mid = (lo + hi) / 2;',
      '    if (arr[mid] == target) {',
      '      return mid;',
      '    }',
      '    if (arr[mid] < target) {',
      '      lo = mid + 1;',
      '    } else {',
      '      hi = mid - 1;',
      '    }',
      '  }',
      '  return -1;',
      '}',
    ],
    anchors: {
      compare: 6,
      found: 7,
      discardLeft: 10,
      discardRight: 12,
      missing: 15,
    },
  }
}
