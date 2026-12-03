import { describe, expect, it } from 'vitest'
import type { SearchInput, SearchStep } from '../algorithms/searching/types'

/** Every list is sorted, so the same cases work for linear and binary. */
export const searchLists: Record<string, number[]> = {
  'minimum size (3)': [2, 5, 9],
  'maximum size (10)': [3, 8, 15, 21, 34, 47, 52, 68, 75, 90],
  duplicates: [1, 2, 2, 2, 5, 7],
  'one box': [7],
}

/** Every value, plus targets below, above and between the values. */
export function targetsFor(values: readonly number[]): number[] {
  return [0, 100, ...values, ...values.map((v) => v + 0.5)]
}

type SearchFn = (input: SearchInput) => SearchStep[]

/** Rules every searching algorithm must follow. */
export function describeSearchContract(name: string, search: SearchFn) {
  describe.each(Object.entries(searchLists))(
    `${name} contract (%s)`,
    (_name, values) => {
      it('finds every value in the list and reports the rest as missing', () => {
        for (const target of targetsFor(values)) {
          const last = search({ values, target }).at(-1)
          if (values.includes(target)) {
            expect(last?.type).toBe('found')
            if (last?.type === 'found') {
              expect(values[last.index]).toBe(target)
            }
          } else {
            expect(last?.type).toBe('missing')
          }
        }
      })

      it('ends with exactly one closing step', () => {
        for (const target of targetsFor(values)) {
          const steps = search({ values, target })
          const closing = steps.filter(
            (s) => s.type === 'found' || s.type === 'missing',
          )
          expect(closing).toHaveLength(1)
          expect(steps.at(-1)).toBe(closing[0])
        }
      })

      it('only points at boxes on the board', () => {
        const last = values.length - 1
        for (const target of targetsFor(values)) {
          for (const step of search({ values, target })) {
            if (step.type === 'compare' || step.type === 'found') {
              expect(step.index).toBeGreaterThanOrEqual(0)
              expect(step.index).toBeLessThanOrEqual(last)
            }
            if (step.type === 'discard') {
              expect(step.from).toBeGreaterThanOrEqual(0)
              expect(step.from).toBeLessThanOrEqual(step.to)
              expect(step.to).toBeLessThanOrEqual(last)
            }
          }
        }
      })

      it('gives every step an anchor and a message', () => {
        for (const target of targetsFor(values)) {
          for (const step of search({ values, target })) {
            expect(step.anchor).not.toBe('')
            expect(step.msg).not.toBe('')
          }
        }
      })

      it('does not mutate the input array', () => {
        const copy = [...values]
        search({ values, target: values[0] ?? 0 })
        expect(values).toEqual(copy)
      })
    },
  )
}
