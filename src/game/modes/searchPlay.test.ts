import { describe, expect, it } from 'vitest'
import { binarySearch } from '../../algorithms/searching/binarySearch'
import { linearSearch } from '../../algorithms/searching/linearSearch'
import { searchLists, targetsFor } from '../../test/searchContract'
import {
  createSearchPlayState,
  getExpectedSearchMove,
  perfectSearchMoves,
  searchPlayReducer,
} from './searchPlay'

describe('searchPlay', () => {
  it.each([
    ['linearSearch', linearSearch],
    ['binarySearch', binarySearch],
  ] as const)('%s finishes every case with a perfect run', (_name, search) => {
    for (const values of Object.values(searchLists)) {
      for (const target of targetsFor(values)) {
        const steps = search({ values, target })
        const moves = perfectSearchMoves(steps)
        let state = createSearchPlayState(steps, 3)
        for (const move of moves) {
          expect(state.status).toBe('playing')
          state = searchPlayReducer(state, move, steps)
        }
        expect(state.status).toBe('won')
        expect(state.mistakes).toBe(0)
      }
    }
  })

  it('loses a life on a wrong decision and loses when out of lives', () => {
    const steps = binarySearch({ values: [1, 3, 5, 7, 9], target: 7 })
    expect(getExpectedSearchMove(steps, 0)).toMatchObject({
      type: 'discard',
      side: 'right',
    })

    let state = createSearchPlayState(steps, 2)
    state = searchPlayReducer(state, { type: 'found' }, steps)
    expect(state.lives).toBe(1)
    expect(state.mistakes).toBe(1)
    expect(state.status).toBe('playing')
    expect(state.cursor).toBe(0)

    state = searchPlayReducer(state, { type: 'discard', side: 'left' }, steps)
    expect(state.lives).toBe(0)
    expect(state.status).toBe('lost')

    // Ignores moves after losing.
    const after = searchPlayReducer(
      state,
      { type: 'discard', side: 'right' },
      steps,
    )
    expect(after).toBe(state)
  })

  it('expects Go left when middle is larger than target and Go right when smaller', () => {
    const smallerSteps = binarySearch({ values: [1, 3, 5, 7, 9], target: 1 })
    expect(getExpectedSearchMove(smallerSteps, 0)).toMatchObject({
      type: 'discard',
      side: 'left',
    })
    const largerSteps = binarySearch({ values: [1, 3, 5, 7, 9], target: 9 })
    expect(getExpectedSearchMove(largerSteps, 0)).toMatchObject({
      type: 'discard',
      side: 'right',
    })
  })
})
