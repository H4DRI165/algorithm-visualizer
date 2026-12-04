import { describe, expect, it } from 'vitest'
import { binarySearch } from '../../algorithms/searching/binarySearch'
import { linearSearch } from '../../algorithms/searching/linearSearch'
import { getSearchBoardView, getSearchWatchView } from './searchView'
import { START_CAPTION } from './watchView'

describe('getSearchBoardView', () => {
  const input = [1, 3, 5, 7, 9]

  it('highlights the current comparison and crossed-out ranges', () => {
    const steps = binarySearch({ values: input, target: 7 })
    // Step 0: compare mid=2 (5)
    expect(getSearchBoardView(input, steps, 0).states).toEqual([
      'idle',
      'idle',
      'comparing',
      'idle',
      'idle',
    ])
    // Step 2: after discarding 0..2, compare mid=3 (7)
    expect(getSearchBoardView(input, steps, 2).states).toEqual([
      'discarded',
      'discarded',
      'discarded',
      'comparing',
      'idle',
    ])
  })

  it('marks the found box after the search finishes', () => {
    const steps = linearSearch({ values: [4, 2, 7], target: 2 })
    expect(getSearchBoardView([4, 2, 7], steps, steps.length).states).toEqual([
      'discarded',
      'found',
      'idle',
    ])
  })
})

describe('getSearchWatchView', () => {
  const input = [1, 3, 5, 7, 9]
  const steps = binarySearch({ values: input, target: 7 })

  it('starts idle with START_CAPTION and zero counts', () => {
    const view = getSearchWatchView(input, steps, 0)
    expect(view.caption).toBe(START_CAPTION)
    expect(view.comparisons).toBe(0)
    expect(view.discarded).toBe(0)
    expect(view.states).toEqual(['idle', 'idle', 'idle', 'idle', 'idle'])
  })

  it('tracks comparisons, discarded count and found state', () => {
    const afterFirstCompare = getSearchWatchView(input, steps, 1)
    expect(afterFirstCompare.comparisons).toBe(1)
    expect(afterFirstCompare.states[2]).toBe('comparing')

    const afterDiscard = getSearchWatchView(input, steps, 2)
    expect(afterDiscard.discarded).toBe(3)
    expect(afterDiscard.states.slice(0, 3)).toEqual([
      'discarded',
      'discarded',
      'discarded',
    ])

    const atEnd = getSearchWatchView(input, steps, steps.length)
    expect(atEnd.comparisons).toBe(2)
    expect(atEnd.states[3]).toBe('found')
  })
})
