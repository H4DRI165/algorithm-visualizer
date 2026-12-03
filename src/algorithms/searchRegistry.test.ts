import { describe, expect, it } from 'vitest'
import {
  binarySearchAlgorithm,
  getSearchingAlgorithm,
  searchingAlgorithms,
} from './searchRegistry'
import { sortingAlgorithms } from './registry'

describe('searching registry', () => {
  it('has unique ids that do not clash with the sorts', () => {
    const ids = [...searchingAlgorithms, ...sortingAlgorithms].map((a) => a.id)
    expect(new Set(ids).size).toBe(ids.length)
  })

  it('finds an algorithm by id', () => {
    expect(getSearchingAlgorithm('binary-search')).toBe(binarySearchAlgorithm)
    expect(getSearchingAlgorithm('nope')).toBeUndefined()
  })

  it('only binary search needs a sorted list', () => {
    expect(
      searchingAlgorithms.filter((a) => a.requiresSorted).map((a) => a.id),
    ).toEqual(['binary-search'])
  })

  it('runs through the shared definition', () => {
    const steps = binarySearchAlgorithm.run({ values: [1, 3, 5], target: 5 })
    expect(steps.at(-1)?.type).toBe('found')
  })
})

describe.each(searchingAlgorithms)('explanation: $name', ({ explanation }) => {
  it('has a summary, an analogy and a when-to-use text', () => {
    for (const text of [
      explanation.summary,
      explanation.analogy,
      explanation.whenToUse,
    ]) {
      expect(text.trim().length).toBeGreaterThan(20)
    }
  })

  it('is general and never points at a position in a puzzle', () => {
    const all = Object.values(explanation).join(' ')
    expect(all).not.toMatch(/position \d|box \d/i)
  })
})
