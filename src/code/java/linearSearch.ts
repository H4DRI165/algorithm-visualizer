import type { CodeListing } from '../listing'

export function getLinearSearchJavaListing(): CodeListing {
  return {
    lines: [
      'static int linearSearch(int[] arr, int target) {',
      '  for (int i = 0; i < arr.length; i++) {',
      '    if (arr[i] == target) {',
      '      return i;',
      '    }',
      '    // arr[i] is not the target, move on',
      '  }',
      '  return -1;',
      '}',
    ],
    anchors: { compare: 3, found: 4, discard: 6, missing: 8 },
  }
}
