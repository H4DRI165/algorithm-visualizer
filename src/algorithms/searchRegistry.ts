import {
  staticListingByLang,
  type CodeListing,
  type Lang,
} from '../code/listing'
import { getBinarySearchListing } from '../code/binarySearch'
import { getLinearSearchListing } from '../code/linearSearch'
import { getBinarySearchJavaListing } from '../code/java/binarySearch'
import { getLinearSearchJavaListing } from '../code/java/linearSearch'
import { getBinarySearchPythonListing } from '../code/python/binarySearch'
import { getLinearSearchPythonListing } from '../code/python/linearSearch'
import { binarySearch } from './searching/binarySearch'
import { linearSearch } from './searching/linearSearch'
import type { SearchInput, SearchStep } from './searching/types'
import type { AlgorithmDef } from './types'

export interface SearchingAlgorithm extends AlgorithmDef<
  SearchInput,
  SearchStep
> {
  category: 'searching'
  /** Binary search only works on a list that is already sorted. */
  requiresSorted: boolean
  listing: (lang?: Lang) => CodeListing
}

export const linearSearchAlgorithm: SearchingAlgorithm = {
  id: 'linear-search',
  name: 'Linear Search',
  category: 'searching',
  complexity: {
    best: 'O(1)',
    average: 'O(n)',
    worst: 'O(n)',
    space: 'O(1)',
  },
  requiresSorted: false,
  run: linearSearch,
  listing: staticListingByLang({
    ts: getLinearSearchListing,
    python: getLinearSearchPythonListing,
    java: getLinearSearchJavaListing,
  }),
  explanation: {
    summary:
      'Linear search looks at the boxes one by one, from the left. If a box is the target, it stops. If it reaches the end without a match, the target is not in the row.',
    analogy:
      'Like looking for a name on a printed list by running your finger down it from the top, one line at a time.',
    whenToUse:
      'A good choice for short lists, and the only choice when the list is not sorted. On a long list it can be slow, because it may have to look at every box.',
  },
}

export const binarySearchAlgorithm: SearchingAlgorithm = {
  id: 'binary-search',
  name: 'Binary Search',
  category: 'searching',
  complexity: {
    best: 'O(1)',
    average: 'O(log n)',
    worst: 'O(log n)',
    space: 'O(1)',
  },
  requiresSorted: true,
  run: binarySearch,
  listing: staticListingByLang({
    ts: getBinarySearchListing,
    python: getBinarySearchPythonListing,
    java: getBinarySearchJavaListing,
  }),
  explanation: {
    summary:
      'Binary search needs a sorted row. It looks at the middle box. If that box is too small, everything to its left is too small as well, so that whole half is crossed out. If it is too big, the right half goes. It repeats on what is left until it finds the target or nothing is left.',
    analogy:
      'Like guessing a number from 1 to 100 when you are told higher or lower: you always guess the middle, and each answer throws away half of the numbers.',
    whenToUse:
      'A great choice for long lists that are already sorted, because doubling the list adds only one more look. It cannot be used on a list that is not sorted.',
  },
}

export const searchingAlgorithms: readonly SearchingAlgorithm[] = [
  linearSearchAlgorithm,
  binarySearchAlgorithm,
]

export function getSearchingAlgorithm(
  id: string,
): SearchingAlgorithm | undefined {
  return searchingAlgorithms.find((a) => a.id === id)
}
