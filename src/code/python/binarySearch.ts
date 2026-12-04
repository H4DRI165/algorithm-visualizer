import type { CodeListing } from '../listing'

export function getBinarySearchPythonListing(): CodeListing {
  return {
    lines: [
      'def binary_search(arr, target):',
      '    lo, hi = 0, len(arr) - 1',
      '    while lo <= hi:',
      '        mid = (lo + hi) // 2',
      '        if arr[mid] == target:',
      '            return mid',
      '        if arr[mid] < target:',
      '            lo = mid + 1',
      '        else:',
      '            hi = mid - 1',
      '    return -1',
    ],
    anchors: {
      compare: 5,
      found: 6,
      discardLeft: 8,
      discardRight: 10,
      missing: 11,
    },
  }
}
