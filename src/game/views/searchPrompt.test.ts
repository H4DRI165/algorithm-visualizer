import { describe, expect, it } from 'vitest'
import { binarySearch } from '../../algorithms/searching/binarySearch'
import { linearSearch } from '../../algorithms/searching/linearSearch'
import { getSearchPrompt } from './searchPrompt'

describe('getSearchPrompt', () => {
  it('builds Found and Move on options for linear search', () => {
    const values = [4, 2, 7]
    const steps = linearSearch({ values, target: 7 })
    const prompt = getSearchPrompt(steps, 0, 7, false, values)
    expect(prompt?.question).toBe('Is 4 equal to the target 7?')
    expect(prompt?.options.map((o) => o.label)).toEqual(['Found', 'Move on'])
    expect(prompt?.options.map((o) => o.shortcut)).toEqual(['F', 'N'])
  })

  it('builds Go left, Found, and Go right options for binary search', () => {
    const values = [1, 3, 5, 7, 9]
    const steps = binarySearch({ values, target: 7 })
    const prompt = getSearchPrompt(steps, 0, 7, true, values)
    expect(prompt?.question).toBe('How does the middle box 5 compare to 7?')
    expect(prompt?.options.map((o) => o.label)).toEqual([
      'Go left',
      'Found',
      'Go right',
    ])
    expect(prompt?.options.map((o) => o.shortcut)).toEqual(['L', 'F', 'R'])
  })

  it('maps Go left and Go right to the matching binary search directions', () => {
    const values = [1, 3, 5, 7, 9]
    const steps = binarySearch({ values, target: 1 })
    const prompt = getSearchPrompt(steps, 0, 1, true, values)
    const goLeft = prompt?.options.find((o) => o.label === 'Go left')
    const goRight = prompt?.options.find((o) => o.label === 'Go right')
    expect(goLeft?.detail).toBe('5 > 1')
    expect(goLeft?.move).toEqual({ type: 'discard', side: 'left' })
    expect(goRight?.detail).toBe('5 < 1')
    expect(goRight?.move).toEqual({ type: 'discard', side: 'right' })
  })
})
