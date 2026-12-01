import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { PracticeScreen } from './PracticeScreen'

function setup() {
  const user = userEvent.setup()
  render(<PracticeScreen onBack={() => {}} />)
  const openSheet = () =>
    user.click(screen.getByRole('button', { name: 'Edit setup' }))
  const chip = (group: string, name: string) =>
    within(screen.getByRole('group', { name: group })).getByRole('button', {
      name,
    })
  return { user, openSheet, chip }
}

describe('Practice modes', () => {
  it('starts in Be the algorithm', async () => {
    const { openSheet, chip } = setup()
    await openSheet()
    expect(chip('Mode', 'Be the algorithm')).toHaveAttribute(
      'aria-pressed',
      'true',
    )
  })

  it('Predict mode plays the predict game', async () => {
    const { user, openSheet, chip } = setup()
    await openSheet()
    await user.click(chip('Mode', 'Predict'))
    expect(
      screen.getByText('What does the algorithm do first?'),
    ).toBeInTheDocument()
    // Be the algorithm asks "Should these two swap?" with a lone Keep button.
    expect(screen.queryByRole('button', { name: /^keep/i })).toBeNull()
    expect(screen.getAllByRole('button', { name: /positions/i })).toHaveLength(
      3,
    )
  })

  it('Beat mode plays the beat game', async () => {
    const { user, openSheet, chip } = setup()
    await openSheet()
    await user.click(chip('Mode', 'Beat the algorithm'))
    expect(screen.getByLabelText('Game stats')).toHaveTextContent(
      'Your swaps 0',
    )
  })

  it('choosing heap sort while in Beat falls back to Be the algorithm', async () => {
    const { user, openSheet, chip } = setup()
    await openSheet()
    await user.click(chip('Mode', 'Beat the algorithm'))
    await user.click(chip('Algorithm', 'Heap Sort'))
    expect(chip('Mode', 'Be the algorithm')).toHaveAttribute(
      'aria-pressed',
      'true',
    )
    expect(
      screen.getByRole('button', { name: /^left child/i }),
    ).toBeInTheDocument()
  })
})
