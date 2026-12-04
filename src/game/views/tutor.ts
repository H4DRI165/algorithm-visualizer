import type { SearchStep } from '../../algorithms/searching/types'
import type { BaseStep, SortStep } from '../../algorithms/types'
import { getExpectedMove } from '../modes/beTheAlgorithm'
import { getExpectedSearchMove } from '../modes/searchPlay'

/** What the missed answer was, so the note can explain the right line. */
export type TutorKind =
  | 'swap'
  | 'keep'
  | 'select'
  | 'take'
  | 'move'
  | 'step'
  | 'found'
  | 'discard'
  | 'discardLeft'
  | 'discardRight'

export interface Tutor {
  anchor: string
  kind: TutorKind
}

/**
 * Be the algorithm: the code line that decides the move the player missed.
 * A missed swap points at the swap line. A missed keep points at the check,
 * because the check is what fails to fire.
 */
export function getTutor(
  steps: readonly SortStep[],
  cursor: number,
): Tutor | undefined {
  const expected = getExpectedMove(steps, cursor)
  const current = steps[cursor]
  if (!expected || !current) return undefined

  if (
    expected.type === 'keep' ||
    expected.type === 'take' ||
    expected.type === 'move'
  ) {
    return { anchor: current.anchor, kind: expected.type }
  }

  // The swap or select step is the current step, or the one right after a compare.
  const target = current.type === 'compare' ? steps[cursor + 1] : current
  return target ? { anchor: target.anchor, kind: expected.type } : undefined
}

/** A missed Predict step points at that step's line. */
export function getStepTutor(
  steps: readonly BaseStep[],
  cursor: number,
): Tutor | undefined {
  const step = steps[cursor]
  return step ? { anchor: step.anchor, kind: 'step' } : undefined
}

/** Searching Be the algorithm: the line that decides match vs discard. */
export function getSearchTutor(
  steps: readonly SearchStep[],
  cursor: number,
): Tutor | undefined {
  const expected = getExpectedSearchMove(steps, cursor)
  const outcome = steps[cursor + 1]
  if (!expected || !outcome) return undefined
  if (expected.type === 'found') {
    return { anchor: outcome.anchor, kind: 'found' }
  }
  const kind: TutorKind =
    outcome.anchor === 'discardLeft'
      ? 'discardLeft'
      : outcome.anchor === 'discardRight'
        ? 'discardRight'
        : 'discard'
  return { anchor: outcome.anchor, kind }
}

export function tutorNote(kind: TutorKind, line: number): string {
  switch (kind) {
    case 'swap':
      return `Line ${line} is the swap. It runs when the pair is out of order.`
    case 'keep':
      return `Line ${line} is the check. This pair passes it, so nothing happens.`
    case 'select':
      return `Line ${line} updates the selected box.`
    case 'step':
      return `Line ${line} is where this step happens.`
    case 'take':
      return `Line ${line} is the check. It decides which box is taken next.`
    case 'move':
      return `Line ${line} is the check. This box passes it, so it goes on the left of the pivot.`
    case 'found':
      return `Line ${line} returns the position because this box matches the target.`
    case 'discard':
      return `Line ${line} moves on because this box is not the target.`
    case 'discardLeft':
      return `Line ${line} drops the left half because the middle box is smaller than the target.`
    case 'discardRight':
      return `Line ${line} drops the right half because the middle box is larger than the target.`
  }
}
