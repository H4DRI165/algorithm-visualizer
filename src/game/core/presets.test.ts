import { describe, expect, it } from 'vitest'
import { countInversions } from '../../test/sortContract'
import type { Order } from '../../algorithms/types'
import { BoxValuesSchema } from '../../schemas/boxes'
import { PRESETS, makePreset } from './presets'
import { seededRng } from './stats'

const orders: Order[] = ['asc', 'desc']
const sizes = [3, 4, 5, 6, 7, 8, 9, 10]

describe.each(PRESETS)('preset $id', ({ id }) => {
  it.each(orders)('always gives a valid array (%s)', (order) => {
    const rng = seededRng(7)
    for (const size of sizes) {
      for (let round = 0; round < 20; round++) {
        const values = makePreset(id, size, order, rng)
        expect(values).toHaveLength(size)
        expect(BoxValuesSchema.safeParse(values).success).toBe(true)
      }
    }
  })
})

describe('preset shapes', () => {
  it.each(orders)('sorted is already in order (%s)', (order) => {
    const rng = seededRng(1)
    for (const size of sizes) {
      const values = makePreset('sorted', size, order, rng)
      expect(countInversions(values, order)).toBe(0)
    }
  })

  it.each(orders)('reversed is the worst case (%s)', (order) => {
    const rng = seededRng(2)
    for (const size of sizes) {
      const values = makePreset('reversed', size, order, rng)
      expect(countInversions(values, order)).toBe((size * (size - 1)) / 2)
    }
  })

  it.each(orders)('nearly-sorted has exactly one inversion (%s)', (order) => {
    const rng = seededRng(3)
    for (const size of sizes) {
      for (let round = 0; round < 20; round++) {
        const values = makePreset('nearly-sorted', size, order, rng)
        expect(countInversions(values, order)).toBe(1)
      }
    }
  })

  it('duplicates always repeats at least one value', () => {
    const rng = seededRng(4)
    for (const size of sizes) {
      for (let round = 0; round < 20; round++) {
        const values = makePreset('duplicates', size, 'asc', rng)
        expect(new Set(values).size).toBeLessThan(values.length)
      }
    }
  })

  it('clamps the size to 3 to 10', () => {
    expect(makePreset('random', 1, 'asc')).toHaveLength(3)
    expect(makePreset('random', 99, 'asc')).toHaveLength(10)
  })
})
