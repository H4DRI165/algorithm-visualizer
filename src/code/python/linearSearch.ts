import type { CodeListing } from '../listing'

export function getLinearSearchPythonListing(): CodeListing {
  return {
    lines: [
      'def linear_search(arr, target):',
      '    for i in range(len(arr)):',
      '        if arr[i] == target:',
      '            return i',
      '        # arr[i] is not the target, move on',
      '    return -1',
    ],
    anchors: { compare: 3, found: 4, discard: 5, missing: 6 },
  }
}
