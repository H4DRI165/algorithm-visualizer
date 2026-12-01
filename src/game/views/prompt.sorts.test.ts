import { describe, expect, it } from 'vitest'
import { heapSort } from '../../algorithms/sorting/heapSort'
import { quickSort } from '../../algorithms/sorting/quickSort'
import { getFallbackHint, getPrompt } from './prompt'

describe('getPrompt for quick sort', () => {
  const steps = quickSort([3, 1, 2])

  it('asks whether the box moves left of the pivot', () => {
    const prompt = getPrompt(steps, 1, 'partition', 'asc')
    expect(prompt?.question).toBe(
      'Compare 3 with the pivot 2. Does this box belong on the left of the pivot?',
    )
    expect(prompt?.options.map((o) => o.id)).toEqual(['move', 'keep'])
    expect(prompt?.options[0]?.move).toEqual({ type: 'move' })
  })

  it('asks the pivot placement as a lone swap, and skips the pivot pick', () => {
    expect(getPrompt(steps, 0, 'partition', 'asc')).toBeNull()
    const lone = getPrompt(steps, 4, 'partition', 'asc')
    expect(lone?.question).toBe('Swap the pivot 2 into position 2.')
    expect(lone?.options.map((o) => o.id)).toEqual(['swap'])
  })
})

describe('getPrompt for heap sort', () => {
  const steps = heapSort([3, 1, 2])

  it('asks for the bigger child, then swap or keep', () => {
    const children = getPrompt(steps, 0, 'heap', 'asc')
    expect(children?.question).toBe(
      'Compare the children 1 and 2. Which child is the bigger one?',
    )
    expect(children?.options.map((o) => o.id)).toEqual(['left', 'right'])

    const parent = getPrompt(steps, 1, 'heap', 'asc')
    expect(parent?.question).toBe(
      'Compare the parent 3 with its bigger child 2. Should these two swap?',
    )
    expect(parent?.options.map((o) => o.id)).toEqual(['swap', 'keep'])
  })

  it('says smaller in descending order', () => {
    const desc = heapSort([3, 1, 2], { order: 'desc' })
    expect(getPrompt(desc, 0, 'heap', 'desc')?.question).toContain('smaller')
  })
})

describe('getFallbackHint for the new styles', () => {
  it('follows the order', () => {
    expect(getFallbackHint('partition', 'asc')).toContain('smaller')
    expect(getFallbackHint('partition', 'desc')).toContain('larger')
    expect(getFallbackHint('heap', 'asc')).toContain('bigger')
    expect(getFallbackHint('heap', 'desc')).toContain('smaller')
  })
})
