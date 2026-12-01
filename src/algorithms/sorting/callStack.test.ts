import { describe, expect, it } from 'vitest'
import type { Order } from '../types'
import { mergeSort } from './mergeSort'
import { quickSort } from './quickSort'
import { sortCases } from '../../test/sortContract'

describe.each([
  ['mergeSort', mergeSort],
  ['quickSort', quickSort],
] as const)('%s call stack', (_name, sort) => {
  describe.each(['asc', 'desc'] as Order[])('%s', (order) => {
    describe.each(Object.entries(sortCases))('%s', (_case, input) => {
      const steps = sort(input, { order })

      it('gives every step a stack, never deeper than the list', () => {
        for (const step of steps) {
          expect(step.stack).toBeDefined()
          expect(step.stack?.length ?? 0).toBeLessThanOrEqual(input.length)
        }
      })
    })
  })
})

describe('mergeSort([3, 1, 2]) stacks', () => {
  const steps = mergeSort([3, 1, 2])

  it('starts with the inner merge on top of the outer one', () => {
    expect(steps[0]?.stack).toEqual(['mergeSort(0, 2)', 'mergeSort(0, 1)'])
  })

  it('has only the outer call for the last merge', () => {
    expect(steps[3]?.stack).toEqual(['mergeSort(0, 2)'])
  })

  it('is empty once the sort is finished', () => {
    expect(steps[steps.length - 1]?.stack).toEqual([])
  })
})

describe('quickSort([3, 1, 2]) stacks', () => {
  const steps = quickSort([3, 1, 2])

  it('keeps the partition inside its own call', () => {
    expect(steps[0]?.stack).toEqual(['quickSort(0, 2)'])
    expect(steps[4]?.stack).toEqual(['quickSort(0, 2)'])
  })

  it('stacks the recursive calls on top of the parent', () => {
    expect(steps[6]?.stack).toEqual(['quickSort(0, 2)', 'quickSort(0, 0)'])
    expect(steps[7]?.stack).toEqual(['quickSort(0, 2)', 'quickSort(2, 2)'])
  })
})
