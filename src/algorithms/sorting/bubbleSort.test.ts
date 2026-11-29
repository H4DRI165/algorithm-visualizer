import { describe, expect, it } from 'vitest'
import {
  countInversions,
  describeSortContract,
  replay,
  sortCases,
} from '../../test/sortContract'
import type { Order } from '../types'
import { bubbleSort } from './bubbleSort'

describeSortContract('bubbleSort', bubbleSort)

describe.each(['asc', 'desc'] as Order[])(
  'bubbleSort details (%s)',
  (order) => {
    describe.each(Object.entries(sortCases))('%s', (_name, input) => {
      const steps = bubbleSort(input, { order })

      it('swap count equals the number of inversions', () => {
        const swaps = steps.filter((s) => s.type === 'swap').length
        expect(swaps).toBe(countInversions(input, order))
      })

      it('every swap directly follows a compare of the same pair', () => {
        steps.forEach((step, k) => {
          if (step.type !== 'swap') return
          const prev = steps[k - 1]
          expect(prev?.type).toBe('compare')
          if (prev?.type === 'compare') {
            expect(prev.indices).toEqual(step.indices)
          }
        })
      })
    })
  },
)

describe('bubbleSort (general)', () => {
  it('defaults to ascending order', () => {
    const input = [3, 1, 2]
    expect(replay(input, bubbleSort(input))).toEqual([1, 2, 3])
  })
})
