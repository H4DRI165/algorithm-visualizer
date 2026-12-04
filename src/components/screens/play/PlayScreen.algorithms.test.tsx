import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import {
  mergeSortAlgorithm,
  selectionSortAlgorithm,
} from '../../../algorithms/registry'
import {
  binarySearchAlgorithm,
  linearSearchAlgorithm,
} from '../../../algorithms/searchRegistry'
import { PlayScreen } from './PlayScreen'

// Perfect run for [3, 1, 2]: new smallest, keep, swap, new smallest, swap.
function setup() {
  const user = userEvent.setup()
  render(
    <PlayScreen
      title="Selection test"
      algorithm={selectionSortAlgorithm}
      input={[3, 1, 2]}
    />,
  )
  const click = (name: RegExp) =>
    user.click(screen.getByRole('button', { name }))
  return { user, click }
}

describe('PlayScreen with selection sort', () => {
  it('asks "new smallest or keep" and marks the selected box', () => {
    setup()
    expect(
      screen.getByRole('button', { name: /new smallest/i }),
    ).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /^keep/i })).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: /^swap/i })).toBeNull()
    expect(screen.getByLabelText('Box 1: 3, selected')).toBeInTheDocument()
    expect(screen.getByLabelText('Box 2: 1, comparing')).toBeInTheDocument()
  })

  it('a correct answer scores and moves the selection', async () => {
    const { click } = setup()
    await click(/new smallest/i)
    expect(screen.getByLabelText('Game stats')).toHaveTextContent('Score 10')
    expect(screen.getByLabelText('Box 2: 1, selected')).toBeInTheDocument()
    expect(screen.getByLabelText('Box 3: 2, comparing')).toBeInTheDocument()
  })

  it('a wrong answer costs a life', async () => {
    const { click } = setup()
    await click(/^keep/i)
    expect(screen.getByLabelText('Lives: 2 of 3')).toBeInTheDocument()
    expect(screen.getByText(/not quite/i)).toBeInTheDocument()
  })

  it('a perfect run wins, including the lone swap prompts', async () => {
    const { click } = setup()
    await click(/new smallest/i)
    await click(/^keep/i)

    // Now only the swap is offered.
    expect(screen.queryByRole('button', { name: /^keep/i })).toBeNull()
    expect(screen.getByText(/swap the smallest/i)).toBeInTheDocument()
    await click(/^swap/i)

    await click(/new smallest/i)
    await click(/^swap/i)

    expect(screen.getByText('Level complete!')).toBeInTheDocument()
    expect(screen.getByLabelText('3 of 3 stars')).toBeInTheDocument()
  })

  it('the N and K keys answer the question', async () => {
    const { user } = setup()
    await user.keyboard('n')
    expect(screen.getByLabelText('Game stats')).toHaveTextContent('Score 10')
    await user.keyboard('k')
    expect(screen.getByLabelText('Game stats')).toHaveTextContent('Streak 2')
  })
})

describe('PlayScreen with merge sort', () => {
  // Perfect run for [3, 1, 2]: take right, take left, take right.
  function setup() {
    const user = userEvent.setup()
    render(
      <PlayScreen
        title="Merge test"
        algorithm={mergeSortAlgorithm}
        input={[3, 1, 2]}
      />,
    )
    const click = (name: RegExp) =>
      user.click(screen.getByRole('button', { name }))
    return { user, click }
  }

  it('asks which box goes next, with no swap button', () => {
    setup()
    expect(
      screen.getByRole('button', { name: /^take left/i }),
    ).toBeInTheDocument()
    expect(
      screen.getByRole('button', { name: /^take right/i }),
    ).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: /^swap/i })).toBeNull()
    expect(screen.getByLabelText('Box 1: 3, comparing')).toBeInTheDocument()
    expect(screen.getByLabelText('Box 2: 1, comparing')).toBeInTheDocument()
  })

  it('a wrong answer costs a life', async () => {
    const { click } = setup()
    await click(/^take left/i)
    expect(screen.getByLabelText('Lives: 2 of 3')).toBeInTheDocument()
    expect(screen.getByText(/not quite/i)).toBeInTheDocument()
  })

  it('a perfect run wins and the board shows the merged boxes', async () => {
    const { click } = setup()
    await click(/^take right/i)
    expect(screen.getByLabelText('Box 1: 1, comparing')).toBeInTheDocument()
    expect(screen.getByLabelText('Box 2: 3, idle')).toBeInTheDocument()
    await click(/^take left/i)
    await click(/^take right/i)
    expect(screen.getByText('Level complete!')).toBeInTheDocument()
    expect(screen.getByLabelText('3 of 3 stars')).toBeInTheDocument()
  })

  it('the L and R keys answer the question', async () => {
    const { user } = setup()
    await user.keyboard('r')
    expect(screen.getByLabelText('Game stats')).toHaveTextContent('Score 10')
    await user.keyboard('l')
    expect(screen.getByLabelText('Game stats')).toHaveTextContent('Streak 2')
  })
})

describe('PlayScreen with searching', () => {
  it('plays linear search to completion with Found and Move on', async () => {
    const user = userEvent.setup()
    render(
      <PlayScreen
        title="Linear search test"
        algorithm={linearSearchAlgorithm}
        input={[4, 2, 7]}
        target={7}
      />,
    )
    expect(screen.getByText('7', { selector: 'strong' })).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: /^move on/i }))
    expect(screen.getByLabelText('Box 1: 4, discarded')).toBeInTheDocument()
    await user.keyboard('n')
    await user.keyboard('f')
    expect(screen.getByText('Level complete!')).toBeInTheDocument()
    expect(screen.getByLabelText('3 of 3 stars')).toBeInTheDocument()
  })

  it('plays binary search and explains mistakes with the tutor line', async () => {
    const user = userEvent.setup()
    render(
      <PlayScreen
        title="Binary search test"
        algorithm={binarySearchAlgorithm}
        input={[1, 3, 5, 7, 9]}
        target={7}
      />,
    )
    // Wrong choice: Go left when 5 < 7
    await user.click(screen.getByRole('button', { name: /^go left/i }))
    expect(screen.getByLabelText('Lives: 2 of 3')).toBeInTheDocument()
    expect(document.querySelector('[data-tutor="true"]')).toHaveTextContent(
      'lo = mid + 1;',
    )

    // Right choices: Go right, then Found
    await user.keyboard('r')
    expect(screen.getByLabelText('Box 1: 1, discarded')).toBeInTheDocument()
    expect(screen.getByLabelText('Box 4: 7, comparing')).toBeInTheDocument()
    await user.keyboard('f')
    expect(screen.getByText('Level complete!')).toBeInTheDocument()
  })
})
