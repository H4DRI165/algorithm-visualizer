import { describe, expect, it } from 'vitest'
import { describeSearchContract, searchLists } from '../../test/searchContract'
import { linearSearch } from './linearSearch'

describeSearchContract('linearSearch', linearSearch)

describe.each(Object.entries(searchLists))(
  'linearSearch details (%s)',
  (_name, values) => {
    it('stops at the first match', () => {
      for (const target of values) {
        const compares = linearSearch({ values, target }).filter(
          (s) => s.type === 'compare',
        )
        expect(compares).toHaveLength(values.indexOf(target) + 1)
      }
    })

    it('checks every box when the target is missing', () => {
      const compares = linearSearch({ values, target: 0 }).filter(
        (s) => s.type === 'compare',
      )
      expect(compares).toHaveLength(values.length)
    })
  },
)

describe('linearSearch([4, 2, 7])', () => {
  it('produces the expected steps when the target is found', () => {
    const types = linearSearch({ values: [4, 2, 7], target: 7 }).map(
      (s) => s.type,
    )
    expect(types).toEqual([
      'compare',
      'discard',
      'compare',
      'discard',
      'compare',
      'found',
    ])
  })

  it('crosses out one box at a time', () => {
    const ranges = linearSearch({ values: [4, 2, 7], target: 9 }).flatMap(
      (s) => (s.type === 'discard' ? [[s.from, s.to]] : []),
    )
    expect(ranges).toEqual([
      [0, 0],
      [1, 1],
      [2, 2],
    ])
  })

  it('works on an empty list', () => {
    const steps = linearSearch({ values: [], target: 3 })
    expect(steps.map((s) => s.type)).toEqual(['missing'])
  })
})
