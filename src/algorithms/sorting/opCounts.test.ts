import { describe, expect, it } from 'vitest'
import { sortingAlgorithms } from '../registry'
import { countWork } from '../../game/modes/race'
import { seededRng } from '../../game/core/stats'
import { sortCases } from '../../test/sortContract'
import type { Order } from '../types'
import { opCounters } from './opCounts'

function random(size: number, seed: number): number[] {
  const rng = seededRng(seed)
  return Array.from({ length: size }, () => 1 + Math.floor(rng() * 99))
}

const inputs: Record<string, number[]> = {
  ...sortCases,
  empty: [],
  'one box': [7],
  'two boxes': [2, 1],
  'random 40': random(40, 1),
  'random 120 (duplicates)': random(120, 2),
}

describe.each(sortingAlgorithms)('op counter: $name', (algorithm) => {
  it('exists, so the About charts never fall back to the slow path', () => {
    expect(opCounters[algorithm.id]).toBeDefined()
  })

  describe.each(['asc', 'desc'] as Order[])('%s', (order) => {
    it.each(Object.entries(inputs))(
      'matches the step count (%s)',
      (_name, input) => {
        const counter = opCounters[algorithm.id]
        expect(counter?.(input, order)).toBe(
          countWork(algorithm.run(input, { order })),
        )
      },
    )

    it('does not change the input', () => {
      const input = [5, 3, 9, 1]
      opCounters[algorithm.id]?.(input, order)
      expect(input).toEqual([5, 3, 9, 1])
    })
  })
})
