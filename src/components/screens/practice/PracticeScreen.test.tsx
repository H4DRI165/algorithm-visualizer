import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { PracticeScreen } from './PracticeScreen'

function setup() {
  const user = userEvent.setup()
  const onBack = vi.fn()
  render(<PracticeScreen onBack={onBack} />)
  const openSheet = () =>
    user.click(screen.getByRole('button', { name: 'Edit setup' }))
  const chip = (group: string, name: string) =>
    within(screen.getByRole('group', { name: group })).getByRole('button', {
      name,
    })
  return { user, onBack, openSheet, chip }
}

describe('PracticeScreen', () => {
  it('starts with the game and a one-line summary, and the setup is hidden', () => {
    setup()
    expect(screen.getByRole('button', { name: /^swap/i })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /^keep/i })).toBeInTheDocument()
    expect(screen.getByLabelText('Practice setup')).toHaveTextContent(
      'Bubble Sort, Ascending, Random, 5 boxes',
    )
    expect(
      screen.queryByRole('region', { name: 'Edit practice setup' }),
    ).toBeNull()
  })

  it('Edit setup opens the sheet and Done closes it', async () => {
    const { user, openSheet } = setup()
    await openSheet()
    expect(
      screen.getByRole('region', { name: 'Edit practice setup' }),
    ).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Done' }))
    expect(
      screen.queryByRole('region', { name: 'Edit practice setup' }),
    ).toBeNull()
  })

  it('Escape closes the sheet', async () => {
    const { user, openSheet } = setup()
    await openSheet()
    await user.keyboard('{Escape}')
    expect(
      screen.queryByRole('region', { name: 'Edit practice setup' }),
    ).toBeNull()
  })

  it('choosing selection sort changes the summary, question and code', async () => {
    const { user, openSheet, chip } = setup()
    await openSheet()
    await user.click(chip('Algorithm', 'Selection Sort'))
    expect(chip('Algorithm', 'Selection Sort')).toHaveAttribute(
      'aria-pressed',
      'true',
    )
    expect(screen.getByLabelText('Practice setup')).toHaveTextContent(
      'Selection Sort',
    )
    expect(
      screen.getByRole('button', { name: /new smallest/i }),
    ).toBeInTheDocument()
    expect(screen.getByText(/function selectionSort/)).toBeInTheDocument()
  })

  it('choosing descending flips the comparison in the code', async () => {
    const { user, openSheet, chip } = setup()
    await openSheet()
    await user.click(chip('Order', 'Descending'))
    expect(screen.getByText(/arr\[j\] < arr\[j \+ 1\]/)).toBeInTheDocument()
  })

  it('the box count follows the chosen size', async () => {
    const { user, openSheet, chip } = setup()
    await openSheet()
    await user.click(chip('Box count', '8'))
    const board = screen.getByRole('list', { name: 'Boxes' })
    expect(within(board).getAllByRole('listitem')).toHaveLength(8)
    expect(screen.getByLabelText('Practice setup')).toHaveTextContent('8 boxes')
  })

  it('New puzzle keeps the setup and restarts the game', async () => {
    const { user } = setup()
    await user.click(screen.getByRole('button', { name: /^swap/i }))
    expect(screen.getByLabelText('Game stats')).toHaveTextContent('Streak')
    await user.click(screen.getByRole('button', { name: 'New puzzle' }))
    expect(screen.getByLabelText('Game stats')).toHaveTextContent('Score 0')
    expect(screen.getByLabelText('Practice setup')).toHaveTextContent(
      'Bubble Sort, Ascending, Random, 5 boxes',
    )
  })

  it('the back button leaves practice', async () => {
    const { user, onBack } = setup()
    await user.click(screen.getByRole('button', { name: 'Back to map' }))
    expect(onBack).toHaveBeenCalledOnce()
  })

  it('builds a challenge link for the current puzzle', async () => {
    const { user, openSheet, chip } = setup()
    await openSheet()
    await user.click(chip('Mode', 'Predict'))
    await user.click(
      screen.getByRole('button', { name: 'Copy challenge link' }),
    )
    await screen.findByRole('status')
    const input = screen.getByLabelText('Challenge link') as HTMLInputElement
    expect(input.value).toContain(
      '#algo=bubble-sort&order=asc&mode=predict&values=',
    )
  })

  it('merge sort asks take left or right and hides Beat from the challenge modes', async () => {
    const { user, openSheet, chip } = setup()
    await openSheet()
    await user.click(chip('Algorithm', 'Merge Sort'))
    expect(
      screen.getByRole('button', { name: /^take left/i }),
    ).toBeInTheDocument()
    expect(
      within(screen.getByRole('group', { name: 'Mode' })).queryByRole(
        'button',
        { name: 'Beat the algorithm' },
      ),
    ).toBeNull()
  })

  it('binary search switches to Target controls, hides Order and Beat, and includes target in share link', async () => {
    const { user, openSheet, chip } = setup()
    await openSheet()
    await user.click(chip('Algorithm', 'Binary Search'))
    expect(screen.queryByRole('group', { name: 'Order' })).toBeNull()
    expect(screen.getByRole('group', { name: 'Target' })).toBeInTheDocument()
    expect(
      within(screen.getByRole('group', { name: 'Mode' })).queryByRole(
        'button',
        { name: 'Beat the algorithm' },
      ),
    ).toBeNull()

    await user.click(chip('Target', 'Missing'))
    expect(screen.getByLabelText('Practice setup')).toHaveTextContent(
      '(missing)',
    )
    await user.click(
      screen.getByRole('button', { name: 'Copy challenge link' }),
    )
    await screen.findByRole('status')
    const input = screen.getByLabelText('Challenge link') as HTMLInputElement
    expect(input.value).toContain('#algo=binary-search')
    expect(input.value).toContain('&target=')
  })
})
