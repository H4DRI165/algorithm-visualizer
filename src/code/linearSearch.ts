import type { CodeListing } from './listing'

export function getLinearSearchListing(): CodeListing {
  return {
    lines: [
      'function linearSearch(arr: number[], target: number): number {',
      '  for (let i = 0; i < arr.length; i++) {',
      '    if (arr[i] === target) {',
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
