import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import {
  heapSortAlgorithm,
  quickSortAlgorithm,
  type SortingAlgorithm,
} from '../../../algorithms/registry'
import { PlayScreen } from './PlayScreen'

function setup(algorithm: SortingAlgorithm) {
  const user = userEvent.setup()
  render(<PlayScreen title="T" algorithm={algorithm} input={[3, 1, 2]} />)
  const click = (name: RegExp) =>
    user.click(screen.getByRole('button', { name }))
  return { user, click }
}

describe('PlayScreen with quick sort', () => {
  it('asks move left or keep, and marks the pivot', () => {
    setup(quickSortAlgorithm)
    expect(
      screen.getByRole('button', { name: /^move left/i }),
    ).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /^keep/i })).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: /^swap/i })).toBeNull()
    expect(screen.getByLabelText('Box 1: 3, comparing')).toBeInTheDocument()
    expect(screen.getByLabelText('Box 3: 2, selected')).toBeInTheDocument()
  })

  it('a wrong answer costs a life', async () => {
    const { click } = setup(quickSortAlgorithm)
    await click(/^move left/i)
    expect(screen.getByLabelText('Lives: 2 of 3')).toBeInTheDocument()
    expect(screen.getByText(/not quite/i)).toBeInTheDocument()
  })

  it('a perfect run wins, including the pivot swap', async () => {
    const { click } = setup(quickSortAlgorithm)
    await click(/^keep/i)
    await click(/^move left/i)
    expect(screen.queryByRole('button', { name: /^keep/i })).toBeNull()
    await click(/^swap/i)
    expect(screen.getByText('Level complete!')).toBeInTheDocument()
    expect(screen.getByLabelText('3 of 3 stars')).toBeInTheDocument()
  })

  it('the K and M keys answer the question', async () => {
    const { user } = setup(quickSortAlgorithm)
    await user.keyboard('k')
    expect(screen.getByLabelText('Game stats')).toHaveTextContent('Score 10')
    await user.keyboard('m')
    expect(screen.getByLabelText('Game stats')).toHaveTextContent('Streak 2')
  })
})

describe('PlayScreen with heap sort', () => {
  it('asks for the bigger child first', () => {
    setup(heapSortAlgorithm)
    expect(
      screen.getByRole('button', { name: /^left child/i }),
    ).toBeInTheDocument()
    expect(
      screen.getByRole('button', { name: /^right child/i }),
    ).toBeInTheDocument()
  })

  it('a perfect run wins', async () => {
    const { click } = setup(heapSortAlgorithm)
    await click(/^right child/i)
    await click(/^keep/i)
    await click(/^swap/i)
    await click(/^keep/i)
    await click(/^swap/i)
    expect(screen.getByText('Level complete!')).toBeInTheDocument()
    expect(screen.getByLabelText('3 of 3 stars')).toBeInTheDocument()
  })
})
