import { describe, expect, it } from 'vitest'
import { heapSort } from '../../algorithms/sorting/heapSort'
import { quickSort } from '../../algorithms/sorting/quickSort'
import type { SortStep } from '../../algorithms/types'
import { perfectMoves } from '../core/perfectRun'
import type { GameState, Move } from '../core/types'
import {
  beTheAlgorithmReducer,
  createInitialState,
  getExpectedMove,
} from './beTheAlgorithm'

function play(
  state: GameState,
  steps: readonly SortStep[],
  ...moves: Move[]
): GameState {
  return moves.reduce((s, move) => beTheAlgorithmReducer(s, move, steps), state)
}

// quickSort([3, 1, 2]):
// 0 select  1 compare(0,2) keep  2 compare(1,2) move + swap  3 swap(0,1)
// 4 swap(1,2) place  5..7 sorted
describe('quick sort moves', () => {
  const steps = quickSort([3, 1, 2])

  it('expects keep, then move, then the lone place swap', () => {
    expect(getExpectedMove(steps, 1)).toMatchObject({ type: 'keep' })
    expect(getExpectedMove(steps, 2)).toMatchObject({ type: 'move' })
    expect(getExpectedMove(steps, 4)).toMatchObject({
      type: 'swap',
      indices: [1, 2],
    })
  })

  it('the perfect run is keep, move, swap', () => {
    expect(perfectMoves(steps)).toEqual([
      { type: 'keep' },
      { type: 'move' },
      { type: 'swap', indices: [1, 2] },
    ])
    const end = play(createInitialState(steps), steps, ...perfectMoves(steps))
    expect(end.status).toBe('won')
    expect(end.score).toBe(10 + 12 + 14)
    expect(end.mistakes).toBe(0)
  })

  it('a correct move skips the swap that follows it', () => {
    const next = play(
      createInitialState(steps),
      steps,
      { type: 'keep' },
      { type: 'move' },
    )
    expect(next.cursor).toBe(4)
  })

  it('moving when keep was expected costs a life and explains', () => {
    const next = play(createInitialState(steps), steps, { type: 'move' })
    expect(next.lives).toBe(2)
    expect(next.cursor).toBe(1)
    expect(next.lastResult?.msg).toContain('stays on the right')
  })

  it('a swap is not accepted for a compare', () => {
    const next = play(createInitialState(steps), steps, {
      type: 'swap',
      indices: [0, 2],
    })
    expect(next.mistakes).toBe(1)
  })
})

// heapSort([3, 1, 2]):
// 0 compare children(1,2)  1 compare(0,2) keep  2 swap extract(0,2)
// 3 sorted  4 compare(0,1) keep  5 swap extract(0,1)  6 sorted  7 sorted
describe('heap sort moves', () => {
  const steps = heapSort([3, 1, 2])

  it('asks which child is bigger with a take move', () => {
    expect(getExpectedMove(steps, 0)).toMatchObject({
      type: 'take',
      side: 'right',
    })
  })

  it('a keep next to an extract swap of the same pair is still a keep', () => {
    expect(getExpectedMove(steps, 1)).toMatchObject({ type: 'keep' })
    expect(getExpectedMove(steps, 4)).toMatchObject({ type: 'keep' })
    expect(getExpectedMove(steps, 2)).toMatchObject({
      type: 'swap',
      indices: [0, 2],
    })
  })

  it('the perfect run wins with 3 stars of moves and no mistakes', () => {
    expect(perfectMoves(steps)).toEqual([
      { type: 'take', side: 'right' },
      { type: 'keep' },
      { type: 'swap', indices: [0, 2] },
      { type: 'keep' },
      { type: 'swap', indices: [0, 1] },
    ])
    const end = play(createInitialState(steps), steps, ...perfectMoves(steps))
    expect(end.status).toBe('won')
    expect(end.score).toBe(10 + 12 + 14 + 16 + 18)
    expect(end.mistakes).toBe(0)
  })

  it('the wrong child costs a life', () => {
    const next = play(createInitialState(steps), steps, {
      type: 'take',
      side: 'left',
    })
    expect(next.lives).toBe(2)
    expect(next.lastResult?.msg).toContain('pick the right child')
  })
})
