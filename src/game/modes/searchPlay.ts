import type { SearchStep } from '../../algorithms/searching/types'
import { DEFAULT_LIVES, pointsForCorrect } from '../core/scoring'
import type { GameState } from '../core/types'

/**
 * `side` is the direction the search moves next (`left` when discarding the
 * right half, `right` when discarding the left half, `next` for linear search).
 */
export type SearchMove =
  { type: 'found' } | { type: 'discard'; side: 'left' | 'right' | 'next' }

export type ExpectedSearchMove =
  | { type: 'found'; msg: string }
  | { type: 'discard'; side: 'left' | 'right' | 'next'; msg: string }

function skipToSearchCompare(
  steps: readonly SearchStep[],
  from: number,
): number {
  let i = from
  while (i < steps.length && steps[i]?.type !== 'compare') i++
  return i
}

function nextDirection(step: SearchStep): 'left' | 'right' | 'next' {
  // Discarding the left half means the target is on the right, and vice versa.
  if (step.anchor === 'discardLeft') return 'right'
  if (step.anchor === 'discardRight') return 'left'
  return 'next'
}

interface Resolved {
  expected: ExpectedSearchMove
  consumed: number
}

function resolve(
  steps: readonly SearchStep[],
  cursor: number,
): Resolved | null {
  const current = steps[cursor]
  if (current?.type !== 'compare') return null

  const next = steps[cursor + 1]
  if (next?.type === 'found') {
    return { expected: { type: 'found', msg: next.msg }, consumed: 2 }
  }
  if (next?.type === 'discard') {
    return {
      expected: { type: 'discard', side: nextDirection(next), msg: next.msg },
      consumed: 2,
    }
  }
  return null
}

export function getExpectedSearchMove(
  steps: readonly SearchStep[],
  cursor: number,
): ExpectedSearchMove | null {
  return resolve(steps, cursor)?.expected ?? null
}

export function createSearchPlayState(
  steps: readonly SearchStep[],
  lives: number = DEFAULT_LIVES,
): GameState {
  const cursor = skipToSearchCompare(steps, 0)
  return {
    cursor,
    lives,
    score: 0,
    streak: 0,
    mistakes: 0,
    status: cursor >= steps.length ? 'won' : 'playing',
  }
}

function matches(move: SearchMove, expected: ExpectedSearchMove): boolean {
  if (expected.type === 'found') return move.type === 'found'
  return move.type === 'discard' && move.side === expected.side
}

export function searchPlayReducer(
  state: GameState,
  move: SearchMove,
  steps: readonly SearchStep[],
): GameState {
  if (state.status !== 'playing') return state

  const resolved = resolve(steps, state.cursor)
  if (resolved === null) return state
  const { expected, consumed } = resolved

  if (matches(move, expected)) {
    const cursor = skipToSearchCompare(steps, state.cursor + consumed)
    return {
      ...state,
      cursor,
      score: state.score + pointsForCorrect(state.streak),
      streak: state.streak + 1,
      status: cursor >= steps.length ? 'won' : 'playing',
      lastResult: { correct: true, msg: `Correct! ${expected.msg}` },
    }
  }

  const lives = state.lives - 1
  return {
    ...state,
    lives,
    mistakes: state.mistakes + 1,
    streak: 0,
    status: lives <= 0 ? 'lost' : 'playing',
    lastResult: { correct: false, msg: `Not quite. ${expected.msg}` },
  }
}

export function perfectSearchMoves(steps: readonly SearchStep[]): SearchMove[] {
  const moves: SearchMove[] = []
  let k = skipToSearchCompare(steps, 0)
  while (k < steps.length) {
    const resolved = resolve(steps, k)
    if (!resolved) {
      k++
      continue
    }
    const { expected } = resolved
    moves.push(
      expected.type === 'found'
        ? { type: 'found' }
        : { type: 'discard', side: expected.side },
    )
    k = skipToSearchCompare(steps, k + resolved.consumed)
  }
  return moves
}
