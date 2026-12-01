export type Order = 'asc' | 'desc'

export interface BaseStep {
  anchor: string
  msg: string
  ptr?: Record<string, number>
  vars?: Record<string, number>
  /** Recursive sorts only: the open calls, oldest first, such as "mergeSort(0, 4)". */
  stack?: string[]
}

export type SortStep = BaseStep &
  (
    | {
        type: 'compare'
        indices: [number, number]
        keepMsg?: string
        /** Merge sort and heap sort children: which box is taken. */
        take?: { side: 'left' | 'right'; msg: string }
        /** Quick sort only: whether this box moves to the pivot's near side. */
        partition?: { move: boolean; msg: string }
      }
    | { type: 'swap'; indices: [number, number] }
    | { type: 'select'; index: number }
    | { type: 'write'; index: number; value: number }
    | { type: 'sorted'; index: number }
  )

export type CompareStyle = 'swap' | 'smallest' | 'merge' | 'partition' | 'heap'

export interface Explanation {
  summary: string
  analogy: string
  whenToUse: string
}

export interface AlgorithmDef<TInput, TStep> {
  id: string
  name: string
  category: 'sorting' | 'searching' | 'pathfinding'
  complexity: { best: string; average: string; worst: string; space: string }
  explanation: Explanation
  run: (input: TInput, opts?: { order: Order }) => TStep[]
}
