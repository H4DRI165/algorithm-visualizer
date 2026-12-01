import type { SortStep } from '../../algorithms/types'
import { getExpectedMove } from '../modes/beTheAlgorithm'

/** What the missed answer was, so the note can explain the right line. */
export type TutorKind = 'swap' | 'keep' | 'select' | 'take' | 'move' | 'step'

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

/** A missed keep or take points at the check. */
export function getStepTutor(
  steps: readonly SortStep[],
  cursor: number,
): Tutor | undefined {
  const step = steps[cursor]
  return step ? { anchor: step.anchor, kind: 'step' } : undefined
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
  }
}
