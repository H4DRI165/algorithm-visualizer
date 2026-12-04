import { listingByLang, type CodeListing, type Lang } from '../code/listing'
import { getBubbleSortListing } from '../code/bubbleSort'
import { getInsertionSortListing } from '../code/insertionSort'
import { getSelectionSortListing } from '../code/selectionSort'
import { getMergeSortListing } from '../code/mergeSort'
import { getQuickSortListing } from '../code/quickSort'
import { getHeapSortListing } from '../code/heapSort'
import { getBubbleSortJavaListing } from '../code/java/bubbleSort'
import { getInsertionSortJavaListing } from '../code/java/insertionSort'
import { getSelectionSortJavaListing } from '../code/java/selectionSort'
import { getMergeSortJavaListing } from '../code/java/mergeSort'
import { getQuickSortJavaListing } from '../code/java/quickSort'
import { getHeapSortJavaListing } from '../code/java/heapSort'
import { getBubbleSortPythonListing } from '../code/python/bubbleSort'
import { getInsertionSortPythonListing } from '../code/python/insertionSort'
import { getSelectionSortPythonListing } from '../code/python/selectionSort'
import { getMergeSortPythonListing } from '../code/python/mergeSort'
import { getQuickSortPythonListing } from '../code/python/quickSort'
import { getHeapSortPythonListing } from '../code/python/heapSort'
import { bubbleSort } from './sorting/bubbleSort'
import { insertionSort } from './sorting/insertionSort'
import { selectionSort } from './sorting/selectionSort'
import { mergeSort } from './sorting/mergeSort'
import { quickSort } from './sorting/quickSort'
import { heapSort } from './sorting/heapSort'
import {
  getSearchingAlgorithm,
  type SearchingAlgorithm,
} from './searchRegistry'
import type { AlgorithmDef, CompareStyle, Order, SortStep } from './types'

export interface SortingAlgorithm extends AlgorithmDef<
  readonly number[],
  SortStep
> {
  category: 'sorting'
  compareStyle: CompareStyle
  listing: (order: Order, lang?: Lang) => CodeListing
}

export const bubbleSortAlgorithm: SortingAlgorithm = {
  id: 'bubble-sort',
  name: 'Bubble Sort',
  category: 'sorting',
  complexity: {
    best: 'O(n²)',
    average: 'O(n²)',
    worst: 'O(n²)',
    space: 'O(1)',
  },
  compareStyle: 'swap',
  run: bubbleSort,
  listing: listingByLang({
    ts: getBubbleSortListing,
    python: getBubbleSortPythonListing,
    java: getBubbleSortJavaListing,
  }),
  explanation: {
    summary:
      'Bubble sort walks along the row again and again. Each time it looks at two neighbours and, if they are in the wrong order, makes them trade places. After every pass, the biggest box that is not yet sorted has bubbled up to its final place.',
    analogy:
      'Like bubbles rising in a fizzy drink: the biggest bubble reaches the top first, then the next one, and so on.',
    whenToUse:
      'Mostly for teaching. It is simple to follow, but slow on long lists.',
  },
}

export const selectionSortAlgorithm: SortingAlgorithm = {
  id: 'selection-sort',
  name: 'Selection Sort',
  category: 'sorting',
  complexity: {
    best: 'O(n²)',
    average: 'O(n²)',
    worst: 'O(n²)',
    space: 'O(1)',
  },
  compareStyle: 'smallest',
  run: selectionSort,
  listing: listingByLang({
    ts: getSelectionSortListing,
    python: getSelectionSortPythonListing,
    java: getSelectionSortJavaListing,
  }),
  explanation: {
    summary:
      'Selection sort scans the part of the row that is not sorted yet and finds the smallest box. It moves that box into the first open place with one swap, then repeats for the next place.',
    analogy:
      'Like picking players for a team: you look at the whole group, choose the best one, put them first in line, then look at the rest again.',
    whenToUse:
      'Useful when moving items is expensive, because it makes at most one swap per pass. It always scans the whole unsorted part, so it stays slow on long lists, even nearly sorted ones.',
  },
}

export const insertionSortAlgorithm: SortingAlgorithm = {
  id: 'insertion-sort',
  name: 'Insertion Sort',
  category: 'sorting',
  complexity: {
    best: 'O(n)',
    average: 'O(n²)',
    worst: 'O(n²)',
    space: 'O(1)',
  },
  compareStyle: 'swap',
  run: insertionSort,
  listing: listingByLang({
    ts: getInsertionSortListing,
    python: getInsertionSortPythonListing,
    java: getInsertionSortJavaListing,
  }),
  explanation: {
    summary:
      'Insertion sort grows a sorted group on the left. It takes the next box and slides it left, past every box that is out of order, until it fits.',
    analogy:
      'Like sorting playing cards in your hand: you pick up one card and slide it into the right spot among the cards you already hold.',
    whenToUse:
      'A good choice for short lists and for lists that are already nearly sorted, because then each box only moves a little.',
  },
}

export const mergeSortAlgorithm: SortingAlgorithm = {
  id: 'merge-sort',
  name: 'Merge Sort',
  category: 'sorting',
  complexity: {
    best: 'O(n log n)',
    average: 'O(n log n)',
    worst: 'O(n log n)',
    space: 'O(n)',
  },
  // Not swap-based: it compares two heads and writes the merged result back.
  compareStyle: 'merge',
  run: mergeSort,
  listing: listingByLang({
    ts: getMergeSortListing,
    python: getMergeSortPythonListing,
    java: getMergeSortJavaListing,
  }),
  explanation: {
    summary:
      'Merge sort splits the row in half again and again until every piece has a single box. Then it merges the pieces back together two at a time. To merge, it looks at the first box of each piece, takes the smaller one, and repeats until both pieces are used up.',
    analogy:
      'Like two sorted piles of cards: you always take the top card of the pile that has the smaller one, and a new sorted pile grows.',
    whenToUse:
      'A good choice for long lists, because it stays fast whatever the starting order. The price is extra memory for the merged pieces.',
  },
}

export const quickSortAlgorithm: SortingAlgorithm = {
  id: 'quick-sort',
  name: 'Quick Sort',
  category: 'sorting',
  complexity: {
    best: 'O(n log n)',
    average: 'O(n log n)',
    worst: 'O(n²)',
    space: 'O(log n)',
  },
  // Partition-based: it compares each box with a pivot and swaps it across.
  compareStyle: 'partition',
  run: quickSort,
  listing: listingByLang({
    ts: getQuickSortListing,
    python: getQuickSortPythonListing,
    java: getQuickSortJavaListing,
  }),
  explanation: {
    summary:
      'Quick sort picks one box as the pivot. It moves every box that belongs before the pivot to its left, and the rest to its right, so the pivot lands in its final place. Then it does the same on the left part and on the right part.',
    analogy:
      'Like sorting a class by height around one student: everyone shorter stands on one side, everyone taller on the other, and then each group repeats the trick.',
    whenToUse:
      'Usually the fastest choice on long lists in practice, and it needs very little extra memory. It slows down when the pivot is always the smallest or largest box, which happens on lists that are already sorted.',
  },
}

export const heapSortAlgorithm: SortingAlgorithm = {
  id: 'heap-sort',
  name: 'Heap Sort',
  category: 'sorting',
  complexity: {
    best: 'O(n log n)',
    average: 'O(n log n)',
    worst: 'O(n log n)',
    space: 'O(1)',
  },
  // Heap-based: it compares a parent with its children and swaps down the tree.
  compareStyle: 'heap',
  run: heapSort,
  listing: listingByLang({
    ts: getHeapSortListing,
    python: getHeapSortPythonListing,
    java: getHeapSortJavaListing,
  }),
  explanation: {
    summary:
      'Heap sort reads the row as a tree: the first box is the top, the next two are its children, and so on down the row. It first rearranges the boxes so that every parent is at least as big as its children, which puts the biggest box at the top. Then it swaps the top box to the end, where it is done, and sifts the new top down the tree until the order holds again. It repeats this for every box.',
    analogy:
      'Like a knockout tournament: the champion sits at the top. You take the champion out, let the others play again to find the next champion, and keep going until everyone is placed.',
    whenToUse:
      'A good choice when you want steady O(n log n) speed with almost no extra memory. It is rarely the fastest in practice, because it jumps around the row, and it does extra swaps even on a list that is already sorted.',
  },
}

export const sortingAlgorithms: readonly SortingAlgorithm[] = [
  bubbleSortAlgorithm,
  selectionSortAlgorithm,
  insertionSortAlgorithm,
  mergeSortAlgorithm,
  quickSortAlgorithm,
  heapSortAlgorithm,
]

/** Every sort has a Be the algorithm move now. */
export const playAlgorithms: readonly SortingAlgorithm[] = sortingAlgorithms
/**
 * Algorithms Beat can use. It counts swaps, so merge sort (no swaps) is out.
 * Heap sort is out too: it swaps through sorted states, so "fewer swaps than
 * the algorithm" makes no sense for it.
 */
export const swapAlgorithms: readonly SortingAlgorithm[] =
  sortingAlgorithms.filter(
    (a) => a.compareStyle !== 'merge' && a.compareStyle !== 'heap',
  )

export function getSortingAlgorithm(id: string): SortingAlgorithm | undefined {
  return sortingAlgorithms.find((a) => a.id === id)
}

export type AnyAlgorithm = SortingAlgorithm | SearchingAlgorithm

export function getAlgorithm(id: string): AnyAlgorithm | undefined {
  return getSortingAlgorithm(id) ?? getSearchingAlgorithm(id)
}
