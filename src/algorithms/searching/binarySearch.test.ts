import { describe, expect, it } from 'vitest'
import { describeSearchContract, searchLists } from '../../test/searchContract'
import { binarySearch } from './binarySearch'

describeSearchContract('binarySearch', binarySearch)

describe.each(Object.entries(searchLists))(
  'binarySearch details (%s)',
  (_name, values) => {
    const targets = [0, 100, ...values, ...values.map((v) => v + 0.5)]

    it('needs at most floor(log2 n) + 1 looks', () => {
      const limit = Math.floor(Math.log2(values.length)) + 1
      for (const target of targets) {
        const compares = binarySearch({ values, target }).filter(
          (s) => s.type === 'compare',
        )
        expect(compares.length).toBeLessThanOrEqual(limit)
      }
    })

    it('always looks inside the part that is left', () => {
      for (const target of targets) {
        for (const step of binarySearch({ values, target })) {
          if (step.type !== 'compare') continue
          const lo = step.vars?.lo
          const hi = step.vars?.hi
          expect(lo).toBeDefined()
          expect(hi).toBeDefined()
          expect(step.index).toBeGreaterThanOrEqual(lo ?? Infinity)
          expect(step.index).toBeLessThanOrEqual(hi ?? -Infinity)
        }
      }
    })

    it('every compare that does not match is followed by a discard', () => {
      for (const target of targets) {
        const steps = binarySearch({ values, target })
        steps.forEach((step, k) => {
          if (step.type !== 'compare') return
          const next = steps[k + 1]
          const matched = values[step.index] === target
          expect(next?.type).toBe(matched ? 'found' : 'discard')
        })
      }
    })
  },
)

describe('binarySearch([1, 3, 5, 7, 9])', () => {
  const values = [1, 3, 5, 7, 9]

  it('finds 7 in two looks', () => {
    const steps = binarySearch({ values, target: 7 })
    expect(steps.map((s) => s.type)).toEqual([
      'compare',
      'discard',
      'compare',
      'found',
    ])
    const looks = steps.flatMap((s) => (s.type === 'compare' ? [s.index] : []))
    expect(looks).toEqual([2, 3])
  })

  it('crosses out the left side when the middle is too small', () => {
    const discard = binarySearch({ values, target: 7 })[1]
    expect(discard?.anchor).toBe('discardLeft')
    if (discard?.type === 'discard') {
      expect([discard.from, discard.to]).toEqual([0, 2])
    }
  })

  it('crosses out the right side when the middle is too big', () => {
    const discard = binarySearch({ values, target: 1 })[1]
    expect(discard?.anchor).toBe('discardRight')
    if (discard?.type === 'discard') {
      expect([discard.from, discard.to]).toEqual([2, 4])
    }
  })

  it('reports 4 as missing after three looks', () => {
    const steps = binarySearch({ values, target: 4 })
    expect(steps.map((s) => s.type)).toEqual([
      'compare',
      'discard',
      'compare',
      'discard',
      'compare',
      'discard',
      'missing',
    ])
  })

  it('works on an empty list', () => {
    const steps = binarySearch({ values: [], target: 3 })
    expect(steps.map((s) => s.type)).toEqual(['missing'])
  })
})
