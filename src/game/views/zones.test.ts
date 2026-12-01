import { describe, expect, it } from 'vitest'
import { bubbleSort } from '../../algorithms/sorting/bubbleSort'
import { quickSort } from '../../algorithms/sorting/quickSort'
import { zonesFor } from './zones'

// quickSort([3, 1, 2]):
// 0 select  1 compare j=0  2 compare j=1  3 swap  4 swap (place)  5.. sorted
const steps = quickSort([3, 1, 2])

describe('zonesFor', () => {
  it('has no zones before any box is checked', () => {
    expect(zonesFor(steps[1], 3)).toEqual([undefined, undefined, undefined])
  })

  it('marks a checked box that stays on the right', () => {
    expect(zonesFor(steps[2], 3)).toEqual(['right', undefined, undefined])
  })

  it('marks boxes on both sides when the pivot is placed', () => {
    expect(zonesFor(steps[4], 3)).toEqual(['left', 'right', undefined])
  })

  it('is hidden for other sorts and for no step', () => {
    expect(zonesFor(bubbleSort([2, 1, 3])[0], 3)).toBeUndefined()
    expect(zonesFor(undefined, 3)).toBeUndefined()
  })
})
