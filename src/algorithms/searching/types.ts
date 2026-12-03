import type { BaseStep } from '../types'

export interface SearchInput {
  values: readonly number[]
  target: number
}

/**
 * Both searches use the same four moves: look at a box (compare), cross out
 * a range that cannot hold the target (discard), and one of two endings.
 * `from` and `to` are inclusive indices.
 */
export type SearchStep = BaseStep &
  (
    | { type: 'compare'; index: number }
    | { type: 'discard'; from: number; to: number }
    | { type: 'found'; index: number }
    | { type: 'missing' }
  )
