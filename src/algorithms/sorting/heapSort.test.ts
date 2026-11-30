import { describe, expect, it } from 'vitest'
import type { Order } from '../types'
import { heapSort } from './heapSort'
import { describeSortContract, sortCases } from '../../test/sortContract'

describeSortContract('heapSort', heapSort)

describe.each(['asc', 'desc'] as Order[])('heapSort details (%s)', (order) => {
  describe.each(Object.entries(sortCases))('%s', (_name, input) => {
    const steps = heapSort(input, { order })
    const n = input.length

    it('compares siblings, or a parent with one of its children', () => {
      for (const step of steps) {
        if (step.type !== 'compare') continue
        const [a, b] = step.indices
        if (step.anchor === 'compareChild') {
          expect(a % 2).toBe(1)
          expect(b).toBe(a + 1)
        } else {
          expect([2 * a + 1, 2 * a + 2]).toContain(b)
        }
        expect(b).toBeLessThan(n)
      }
    })

    it('swaps either the top to the end or a box down one level', () => {
      for (const step of steps) {
        if (step.type !== 'swap') continue
        const [a, b] = step.indices
        if (step.anchor === 'extract') {
          expect(a).toBe(0)
        } else {
          expect([2 * a + 1, 2 * a + 2]).toContain(b)
        }
      }
    })

    it('moves the top to the end at most n-1 times', () => {
      const extracts = steps.filter((s) => s.anchor === 'extract').length
      expect(extracts).toBeLessThanOrEqual(n - 1)
    })

    it('stays within 3 * n * ceil(log2 n) comparisons', () => {
      const compares = steps.filter((s) => s.type === 'compare').length
      expect(compares).toBeLessThanOrEqual(3 * n * Math.ceil(Math.log2(n)))
    })

    it('never swaps equal values and never writes', () => {
      const arr = [...input]
      for (const step of steps) {
        expect(step.type).not.toBe('write')
        if (step.type !== 'swap') continue
        const [x, y] = step.indices
        const a = arr[x]
        const b = arr[y]
        if (a === undefined || b === undefined) throw new Error('bad index')
        expect(a).not.toBe(b)
        arr[x] = b
        arr[y] = a
      }
    })
  })
})

describe('heapSort([3, 1, 2])', () => {
  it('produces the expected step sequence', () => {
    const types = heapSort([3, 1, 2]).map((s) => s.type)
    expect(types).toEqual([
      'compare',
      'compare',
      'swap',
      'sorted',
      'compare',
      'swap',
      'sorted',
      'sorted',
    ])
  })

  it('moves the top to the end twice', () => {
    const swaps = heapSort([3, 1, 2]).flatMap((s) =>
      s.type === 'swap' ? [s.indices] : [],
    )
    expect(swaps).toEqual([
      [0, 2],
      [0, 1],
    ])
  })

  it('still does swaps on a sorted list (it builds a heap first)', () => {
    const steps = heapSort([1, 2, 3, 4, 5])
    expect(steps.some((s) => s.type === 'swap')).toBe(true)
  })
})
