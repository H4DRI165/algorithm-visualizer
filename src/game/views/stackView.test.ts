import { describe, expect, it } from 'vitest'
import { bubbleSort } from '../../algorithms/sorting/bubbleSort'
import { mergeSort } from '../../algorithms/sorting/mergeSort'
import { stackFor } from './stackView'

describe('stackFor', () => {
  it('is hidden for sorts without a call stack', () => {
    const steps = bubbleSort([2, 1, 3])
    expect(stackFor(steps, undefined)).toBeUndefined()
    expect(stackFor(steps, steps[0])).toBeUndefined()
  })

  it('is empty before the first step of a recursive sort', () => {
    const steps = mergeSort([3, 1, 2])
    expect(stackFor(steps, undefined)).toEqual([])
  })

  it('gives the stack of the step', () => {
    const steps = mergeSort([3, 1, 2])
    expect(stackFor(steps, steps[0])).toEqual([
      'mergeSort(0, 2)',
      'mergeSort(0, 1)',
    ])
  })

  it('is empty for an empty step list', () => {
    expect(stackFor([], undefined)).toBeUndefined()
  })
})
