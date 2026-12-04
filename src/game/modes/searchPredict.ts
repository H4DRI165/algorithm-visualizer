import type { SearchStep } from '../../algorithms/searching/types'
import { DEFAULT_LIVES, pointsForCorrect } from '../core/scoring'
import type { GameState, Move } from '../core/types'
import { OPTION_COUNT, type PredictOption, type PredictPrompt } from './predict'

function compareOption(index: number): PredictOption {
  return {
    id: `compare:${index + 1}`,
    label: `Compare position ${index + 1}`,
  }
}

function discardOption(from: number, to: number): PredictOption {
  return {
    id: `discard:${from + 1}-${to + 1}`,
    label:
      from === to
        ? `Cross out position ${from + 1}`
        : `Cross out positions ${from + 1} to ${to + 1}`,
  }
}

function foundOption(index: number): PredictOption {
  return {
    id: `found:${index + 1}`,
    label: `Found at position ${index + 1}`,
  }
}

const MISSING_OPTION: PredictOption = {
  id: 'missing',
  label: 'Report target is missing',
}

export function optionForSearchStep(step: SearchStep): PredictOption {
  switch (step.type) {
    case 'compare':
      return compareOption(step.index)
    case 'discard':
      return discardOption(step.from, step.to)
    case 'found':
      return foundOption(step.index)
    case 'missing':
      return MISSING_OPTION
  }
}

function boardSize(steps: readonly SearchStep[]): number {
  let max = -1
  for (const step of steps) {
    if (step.type === 'compare' || step.type === 'found') {
      max = Math.max(max, step.index)
    } else if (step.type === 'discard') {
      max = Math.max(max, step.to)
    }
  }
  return Math.max(max + 1, 1)
}

function flippedSearchOptions(step: SearchStep, size: number): PredictOption[] {
  switch (step.type) {
    case 'compare':
      return [
        foundOption(step.index),
        discardOption(step.index, step.index),
        ...(step.index + 1 < size ? [compareOption(step.index + 1)] : []),
        ...(step.index - 1 >= 0 ? [compareOption(step.index - 1)] : []),
      ]
    case 'discard': {
      const out: PredictOption[] = [foundOption(step.from)]
      if (step.from === 0 && step.to < size - 1) {
        out.push(discardOption(step.to, size - 1))
      } else if (step.to === size - 1 && step.from > 0) {
        out.push(discardOption(0, step.from))
      }
      out.push(MISSING_OPTION)
      return out
    }
    case 'found':
      return [
        MISSING_OPTION,
        discardOption(step.index, step.index),
        compareOption(step.index),
      ]
    case 'missing':
      return [foundOption(0), foundOption(size - 1), compareOption(0)]
  }
}

function candidates(
  steps: readonly SearchStep[],
  cursor: number,
  size: number,
): PredictOption[] {
  const nearby = (k: number): PredictOption[] => {
    const step = steps[cursor + k]
    return step ? [optionForSearchStep(step)] : []
  }
  const current = steps[cursor]
  const pool: PredictOption[] = [
    ...nearby(1),
    ...(current ? flippedSearchOptions(current, size) : []),
    ...nearby(-1),
    ...nearby(2),
  ]
  for (let i = 0; i < size; i++) {
    pool.push(compareOption(i), foundOption(i), discardOption(i, i))
  }
  pool.push(MISSING_OPTION)
  return pool
}

export function getSearchPredictOptions(
  steps: readonly SearchStep[],
  cursor: number,
): PredictOption[] {
  const current = steps[cursor]
  if (!current) return []
  const correct = optionForSearchStep(current)
  const seen = new Set([correct.id])
  const distractors: PredictOption[] = []

  for (const option of candidates(steps, cursor, boardSize(steps))) {
    if (distractors.length >= OPTION_COUNT - 1) break
    if (seen.has(option.id)) continue
    seen.add(option.id)
    distractors.push(option)
  }

  const slot = Math.min(cursor % OPTION_COUNT, distractors.length)
  return [...distractors.slice(0, slot), correct, ...distractors.slice(slot)]
}

export function getSearchPredictPrompt(
  steps: readonly SearchStep[],
  cursor: number,
): PredictPrompt | null {
  const options = getSearchPredictOptions(steps, cursor)
  if (options.length === 0) return null
  return {
    question:
      cursor === 0
        ? 'What does the algorithm do first?'
        : 'What does the algorithm do next?',
    options,
  }
}

export function createSearchPredictState(
  steps: readonly SearchStep[],
  lives: number = DEFAULT_LIVES,
): GameState {
  return {
    cursor: 0,
    lives,
    score: 0,
    streak: 0,
    mistakes: 0,
    status: steps.length === 0 ? 'won' : 'playing',
  }
}

export function searchPredictReducer(
  state: GameState,
  move: Move,
  steps: readonly SearchStep[],
): GameState {
  if (state.status !== 'playing') return state
  if (move.type !== 'choose') return state

  const current = steps[state.cursor]
  if (!current) return state
  const correct = optionForSearchStep(current)

  if (move.optionId === correct.id) {
    const cursor = state.cursor + 1
    return {
      ...state,
      cursor,
      score: state.score + pointsForCorrect(state.streak),
      streak: state.streak + 1,
      status: cursor >= steps.length ? 'won' : 'playing',
      lastResult: { correct: true, msg: `Correct! ${current.msg}` },
    }
  }

  const lives = state.lives - 1
  return {
    ...state,
    lives,
    mistakes: state.mistakes + 1,
    streak: 0,
    status: lives <= 0 ? 'lost' : 'playing',
    lastResult: {
      correct: false,
      msg: `Not quite. The next step is: ${correct.label}.`,
    },
  }
}

export function perfectSearchPredictMoves(
  steps: readonly SearchStep[],
): Move[] {
  return steps.map((step) => ({
    type: 'choose',
    optionId: optionForSearchStep(step).id,
  }))
}
