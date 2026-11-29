import { describe, expect, it } from 'vitest'
import type { Order } from '../types'
import { mergeSort } from './mergeSort'
import { describeSortContract, sortCases } from '../../test/sortContract'

describeSortContract('mergeSort', mergeSort)

describe.each(['asc', 'desc'] as Order[])('mergeSort details (%s)', (order) => {
  describe.each(Object.entries(sortCases))('%s', (_name, input) => {
    const steps = mergeSort(input, { order })
    const n = input.length

    it('never swaps, it writes', () => {
      expect(steps.some((s) => s.type === 'swap')).toBe(false)
      expect(steps.some((s) => s.type === 'write')).toBe(true)
    })

    it('compares at most n * ceil(log2 n) times', () => {
      const compares = steps.filter((s) => s.type === 'compare').length
      expect(compares).toBeLessThanOrEqual(n * Math.ceil(Math.log2(n)))
    })

    it('every compare looks at two different boxes on the board', () => {
      for (const step of steps) {
        if (step.type !== 'compare') continue
        const [a, b] = step.indices
        expect(a).toBeLessThan(b)
        expect(a).toBeGreaterThanOrEqual(0)
        expect(b).toBeLessThan(n)
      }
    })

    it('every write lands on the board', () => {
      for (const step of steps) {
        if (step.type !== 'write') continue
        expect(step.index).toBeGreaterThanOrEqual(0)
        expect(step.index).toBeLessThan(n)
      }
    })
  })
})

describe('mergeSort([3, 1, 2])', () => {
  it('produces the expected step sequence', () => {
    const types = mergeSort([3, 1, 2]).map((s) => s.type)
    expect(types).toEqual([
      'compare',
      'write',
      'write',
      'compare',
      'compare',
      'write',
      'write',
      'write',
      'sorted',
      'sorted',
      'sorted',
    ])
  })

  it('writes the merged values in order', () => {
    const writes = mergeSort([3, 1, 2]).flatMap((s) =>
      s.type === 'write' ? [[s.index, s.value]] : [],
    )
    expect(writes).toEqual([
      [0, 1],
      [1, 3],
      [0, 1],
      [1, 2],
      [2, 3],
    ])
  })
})
