import { describe, expect, it } from 'vitest'
import type { Order } from '../types'
import { quickSort } from './quickSort'
import { describeSortContract, sortCases } from '../../test/sortContract'

describeSortContract('quickSort', quickSort)

describe.each(['asc', 'desc'] as Order[])('quickSort details (%s)', (order) => {
  describe.each(Object.entries(sortCases))('%s', (_name, input) => {
    const steps = quickSort(input, { order })
    const n = input.length

    it('compares each pair at most once', () => {
      const compares = steps.filter((s) => s.type === 'compare').length
      expect(compares).toBeLessThanOrEqual((n * (n - 1)) / 2)
    })

    it('every compare looks at a box and the pivot to its right', () => {
      for (const step of steps) {
        if (step.type !== 'compare') continue
        const [a, b] = step.indices
        expect(a).toBeLessThan(b)
        expect(b).toBeLessThan(n)
      }
    })

    it('never swaps a box with itself or with an equal value', () => {
      const arr = [...input]
      for (const step of steps) {
        if (step.type !== 'swap') continue
        const [x, y] = step.indices
        expect(x).not.toBe(y)
        const a = arr[x]
        const b = arr[y]
        if (a === undefined || b === undefined) throw new Error('bad index')
        expect(a).not.toBe(b)
        arr[x] = b
        arr[y] = a
      }
    })

    it('never writes', () => {
      expect(steps.some((s) => s.type === 'write')).toBe(false)
    })
  })
})

describe('quickSort([3, 1, 2])', () => {
  it('produces the expected step sequence', () => {
    const types = quickSort([3, 1, 2]).map((s) => s.type)
    expect(types).toEqual([
      'select',
      'compare',
      'compare',
      'swap',
      'swap',
      'sorted',
      'sorted',
      'sorted',
    ])
  })

  it('picks the last box as the pivot', () => {
    const first = quickSort([3, 1, 2])[0]
    expect(first?.type).toBe('select')
    if (first?.type === 'select') expect(first.index).toBe(2)
  })

  it('swaps the smaller box left, then the pivot into place', () => {
    const swaps = quickSort([3, 1, 2]).flatMap((s) =>
      s.type === 'swap' ? [s.indices] : [],
    )
    expect(swaps).toEqual([
      [0, 1],
      [1, 2],
    ])
  })

  it('needs no swaps on a sorted list', () => {
    const steps = quickSort([1, 2, 3, 4, 5])
    expect(steps.some((s) => s.type === 'swap')).toBe(false)
  })
})
