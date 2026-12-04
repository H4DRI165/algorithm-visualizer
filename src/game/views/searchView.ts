import type { SearchStep } from '../../algorithms/searching/types'
import type { BoxState } from '../../components/board/boxState'
import type { BoardView } from './boardView'
import { START_CAPTION } from './watchView'

export interface SearchWatchView extends BoardView {
  caption: string
  comparisons: number
  discarded: number
}

function applyDiscards(
  states: BoxState[],
  steps: readonly SearchStep[],
  end: number,
): void {
  for (let k = 0; k < end; k++) {
    const step = steps[k]
    if (!step) continue
    if (step.type === 'discard') {
      for (let i = step.from; i <= step.to; i++) {
        if (i >= 0 && i < states.length) states[i] = 'discarded'
      }
    } else if (step.type === 'found') {
      if (step.index >= 0 && step.index < states.length) {
        states[step.index] = 'found'
      }
    }
  }
}

export function getSearchBoardView(
  input: readonly number[],
  steps: readonly SearchStep[],
  cursor: number,
): BoardView {
  const states = input.map((): BoxState => 'idle')
  const end = Math.min(Math.max(cursor, 0), steps.length)
  applyDiscards(states, steps, end)

  const current = steps[cursor]
  if (current?.type === 'compare') {
    if (current.index >= 0 && current.index < states.length) {
      states[current.index] = 'comparing'
    }
  } else if (current?.type === 'found') {
    if (current.index >= 0 && current.index < states.length) {
      states[current.index] = 'found'
    }
  }

  return { values: [...input], states }
}

export function getSearchWatchView(
  input: readonly number[],
  steps: readonly SearchStep[],
  position: number,
): SearchWatchView {
  const states = input.map((): BoxState => 'idle')
  const end = Math.min(Math.max(position, 0), steps.length)
  let comparisons = 0

  for (let k = 0; k < end; k++) {
    if (steps[k]?.type === 'compare') comparisons++
  }
  applyDiscards(states, steps, end)

  const last = end > 0 ? steps[end - 1] : undefined
  if (last?.type === 'compare') {
    if (last.index >= 0 && last.index < states.length) {
      states[last.index] = 'comparing'
    }
  } else if (last?.type === 'found') {
    if (last.index >= 0 && last.index < states.length) {
      states[last.index] = 'found'
    }
  }

  const discarded = states.filter((s) => s === 'discarded').length

  return {
    values: [...input],
    states,
    caption: last?.msg ?? START_CAPTION,
    comparisons,
    discarded,
  }
}
