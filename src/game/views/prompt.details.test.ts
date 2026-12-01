import { describe, expect, it } from 'vitest'
import { bubbleSort } from '../../algorithms/sorting/bubbleSort'
import { heapSort } from '../../algorithms/sorting/heapSort'
import { mergeSort } from '../../algorithms/sorting/mergeSort'
import { quickSort } from '../../algorithms/sorting/quickSort'
import { selectionSort } from '../../algorithms/sorting/selectionSort'
import { getPrompt } from './prompt'

describe('prompt questions with the board values', () => {
  it('swap sorts ask a yes or no question', () => {
    const steps = bubbleSort([2, 1, 3])
    const prompt = getPrompt(steps, 0, 'swap', 'asc', [2, 1, 3])
    expect(prompt?.title).toBe('Compare neighbours')
    expect(prompt?.question).toBe('Is 2 bigger than 1?')
    expect(prompt?.options.map((o) => o.detail)).toEqual(['Yes', 'No'])
  })

  it('descending asks about smaller', () => {
    const steps = bubbleSort([2, 1, 3], { order: 'desc' })
    expect(getPrompt(steps, 0, 'swap', 'desc', [2, 1, 3])?.question).toBe(
      'Is 2 smaller than 1?',
    )
  })

  it('selection compares the candidate with the smallest so far', () => {
    const steps = selectionSort([3, 1, 2])
    const prompt = getPrompt(steps, 1, 'smallest', 'asc', [3, 1, 2])
    expect(prompt?.question).toBe('Is 1 smaller than 3?')
    expect(prompt?.options.map((o) => o.detail)).toEqual(['Yes', 'No'])
  })

  it('quick sort compares the box with the pivot', () => {
    const steps = quickSort([3, 1, 2])
    const prompt = getPrompt(steps, 1, 'partition', 'asc', [3, 1, 2])
    expect(prompt?.question).toBe('Is 3 smaller than the pivot 2?')
    expect(prompt?.options.map((o) => o.detail)).toEqual([
      'Yes, goes left',
      'No, stays right',
    ])
  })

  it('merge shows the value on each side', () => {
    const steps = mergeSort([3, 1, 2])
    const prompt = getPrompt(steps, 0, 'merge', 'asc', [3, 1, 2])
    expect(prompt?.title).toBe('Merge the two groups')
    expect(prompt?.question).toBe('Which front box is smaller?')
    expect(prompt?.options.map((o) => o.detail)).toEqual([
      '3 goes first',
      '1 goes first',
    ])
  })

  it('heap asks about the child first, then parent against child', () => {
    const steps = heapSort([3, 1, 2])
    const children = getPrompt(steps, 0, 'heap', 'asc', [3, 1, 2])
    expect(children?.question).toBe('Which child is bigger?')
    expect(children?.options.map((o) => o.detail)).toEqual(['1', '2'])

    const parent = getPrompt(steps, 1, 'heap', 'asc', [3, 1, 2])
    expect(parent?.question).toBe('Is the child 2 bigger than the parent 3?')
  })

  it('falls back to the long wording when no values are given', () => {
    const steps = bubbleSort([2, 1, 3])
    const prompt = getPrompt(steps, 0, 'swap', 'asc')
    expect(prompt?.question).toBe('Compare 2 and 1. Should these two swap?')
    expect(prompt?.options[0]?.detail).toBeUndefined()
  })
})
