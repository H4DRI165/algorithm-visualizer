import { describe, expect, it } from 'vitest'
import { binarySearch } from '../../algorithms/searching/binarySearch'
import { linearSearch } from '../../algorithms/searching/linearSearch'
import { searchLists, targetsFor } from '../../test/searchContract'
import {
  createSearchPredictState,
  getSearchPredictOptions,
  getSearchPredictPrompt,
  optionForSearchStep,
  perfectSearchPredictMoves,
  searchPredictReducer,
} from './searchPredict'

describe('searchPredict', () => {
  it.each([
    ['linearSearch', linearSearch],
    ['binarySearch', binarySearch],
  ] as const)('%s offers 3 unique options and finishes perfectly', (_n, fn) => {
    for (const values of Object.values(searchLists)) {
      for (const target of targetsFor(values)) {
        const steps = fn({ values, target })
        steps.forEach((step, k) => {
          const options = getSearchPredictOptions(steps, k)
          expect(options).toHaveLength(3)
          expect(new Set(options.map((o) => o.id)).size).toBe(3)
          expect(options[k % 3]?.id).toBe(optionForSearchStep(step).id)
        })

        const moves = perfectSearchPredictMoves(steps)
        let state = createSearchPredictState(steps, 3)
        for (const move of moves) {
          state = searchPredictReducer(state, move, steps)
        }
        expect(state.status).toBe('won')
        expect(state.mistakes).toBe(0)
      }
    }
  })

  it('asks first on cursor 0 and next afterwards', () => {
    const steps = linearSearch({ values: [2, 5, 9], target: 9 })
    expect(getSearchPredictPrompt(steps, 0)?.question).toBe(
      'What does the algorithm do first?',
    )
    expect(getSearchPredictPrompt(steps, 1)?.question).toBe(
      'What does the algorithm do next?',
    )
  })
})
