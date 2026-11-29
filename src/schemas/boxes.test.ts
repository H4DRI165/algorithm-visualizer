import { describe, expect, it } from 'vitest'
import { DEFAULT_VALUES, parseBoxValues } from './boxes'

describe('parseBoxValues', () => {
  it('accepts valid arrays at the size limits', () => {
    expect(parseBoxValues([1, 2, 3])).toEqual([1, 2, 3])
    const ten = [1, 2, 3, 4, 5, 6, 7, 8, 9, 99]
    expect(parseBoxValues(ten)).toEqual(ten)
  })

  it('falls back to defaults for bad input', () => {
    const fallback = [...DEFAULT_VALUES]
    expect(parseBoxValues([1, 2])).toEqual(fallback) // too few
    expect(parseBoxValues(Array(11).fill(5))).toEqual(fallback) // too many
    expect(parseBoxValues([1, 2, 100])).toEqual(fallback) // too big
    expect(parseBoxValues([0, 2, 3])).toEqual(fallback) // too small
    expect(parseBoxValues([1, 2.5, 3])).toEqual(fallback) // not an integer
    expect(parseBoxValues('hello')).toEqual(fallback) // not an array
    expect(parseBoxValues(null)).toEqual(fallback)
  })
})
