import type { BaseStep } from '../../algorithms/types'

/**
 * The call stack to show for a step. Recursive sorts give every step a stack,
 * so before the first step the stack is empty. Other sorts give `undefined`,
 * which hides the panel.
 */
export function stackFor(
  steps: readonly BaseStep[],
  step: BaseStep | undefined,
): readonly string[] | undefined {
  if (step?.stack !== undefined) return step.stack
  return steps[0]?.stack !== undefined ? [] : undefined
}
