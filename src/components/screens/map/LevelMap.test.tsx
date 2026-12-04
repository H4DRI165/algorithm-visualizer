import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { BADGES } from '../../../levels/badges'
import { LEVELS } from '../../../levels/levels'
import { emptyProgress, recordStars } from '../../../levels/progress'
import { LevelMap } from './LevelMap'

function setup(progress = emptyProgress()) {
  const user = userEvent.setup()
  const onSelect = vi.fn()
  const onPractice = vi.fn()
  const onArcade = vi.fn()
  const onResetProgress = vi.fn()
  render(
    <LevelMap
      levels={LEVELS}
      progress={progress}
      onSelect={onSelect}
      onPractice={onPractice}
      onArcade={onArcade}
      onResetProgress={onResetProgress}
    />,
  )
  return { user, onSelect, onPractice, onArcade, onResetProgress }
}

function levelItems() {
  return screen.getAllByRole('button', { name: /^Level \d+:/ })
}

describe('LevelMap', () => {
  it('shows every level as a node on the map', () => {
    setup()
    expect(levelItems().length).toBe(LEVELS.length)
  })

  it('only the first level is open at the start', () => {
    setup()
    expect(screen.getByRole('button', { name: /^Level 1:/ })).toBeEnabled()
    expect(screen.getByRole('button', { name: /^Level 2:/ })).toBeDisabled()
    expect(
      screen.getByRole('button', { name: 'Level 2: Five Boxes, locked' }),
    ).toBeInTheDocument()
  })

  it('shows earned stars and opens the next level', () => {
    let progress = recordStars(emptyProgress(), 'bubble-1', 3)
    progress = recordStars(progress, 'bubble-2', 1)
    setup(progress)
    expect(
      screen.getByRole('button', {
        name: 'Level 1: First Steps, 3 of 3 stars',
      }),
    ).toBeInTheDocument()
    expect(
      screen.getByRole('button', { name: 'Level 2: Five Boxes, 1 of 3 stars' }),
    ).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /^Level 3:/ })).toBeEnabled()
    expect(
      screen.getByText(new RegExp(`of ${LEVELS.length * 3}`)),
    ).toHaveTextContent(`Stars: 4 of ${LEVELS.length * 3}`)
  })

  it('tapping a node opens its details, and Play reports the id', async () => {
    const { user, onSelect } = setup()
    await user.click(screen.getByRole('button', { name: /^Level 1:/ }))
    expect(onSelect).not.toHaveBeenCalled()

    const sheet = screen.getByRole('region', { name: 'Level details' })
    expect(sheet).toHaveTextContent('First Steps')
    expect(sheet).toHaveTextContent('Bubble Sort')
    expect(sheet).toHaveTextContent('3 boxes')
    expect(sheet).toHaveTextContent('3 lives')
    expect(sheet).toHaveTextContent('Best: 0 of 3 stars')

    await user.click(screen.getByRole('button', { name: 'Play' }))
    expect(onSelect).toHaveBeenCalledWith('bubble-1')
  })

  it('the details close with the Close button and with Escape', async () => {
    const { user } = setup()
    await user.click(screen.getByRole('button', { name: /^Level 1:/ }))
    await user.click(screen.getByRole('button', { name: 'Close' }))
    expect(screen.queryByRole('region', { name: 'Level details' })).toBeNull()

    await user.click(screen.getByRole('button', { name: /^Level 1:/ }))
    await user.keyboard('{Escape}')
    expect(screen.queryByRole('region', { name: 'Level details' })).toBeNull()
  })

  it('a locked level cannot be selected', async () => {
    const { user, onSelect } = setup()
    await user.click(screen.getByRole('button', { name: /^Level 2:/ }))
    expect(screen.queryByRole('region', { name: 'Level details' })).toBeNull()
    expect(onSelect).not.toHaveBeenCalled()
  })

  it('opens free practice', async () => {
    const { user, onPractice } = setup()
    await user.click(screen.getByRole('button', { name: 'Free practice' }))
    expect(onPractice).toHaveBeenCalledOnce()
  })

  it('opens Arcade and shows the best score', async () => {
    const { user, onArcade } = setup({
      ...emptyProgress(),
      bestArcadeScore: 120,
    })
    await user.click(screen.getByRole('button', { name: 'Arcade (best 120)' }))
    expect(onArcade).toHaveBeenCalledOnce()
  })

  it('shows a best score of 0 at the start', () => {
    setup()
    expect(
      screen.getByRole('button', { name: 'Arcade (best 0)' }),
    ).toBeInTheDocument()
  })

  it('asks before resetting progress', async () => {
    const { user, onResetProgress } = setup()
    await user.click(screen.getByRole('button', { name: 'Reset progress' }))
    expect(onResetProgress).not.toHaveBeenCalled()
    expect(screen.getByText('Erase all saved stars?')).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Yes, reset' }))
    expect(onResetProgress).toHaveBeenCalledOnce()
    expect(
      screen.getByRole('button', { name: 'Reset progress' }),
    ).toBeInTheDocument()
  })

  it('cancel keeps the progress', async () => {
    const { user, onResetProgress } = setup()
    await user.click(screen.getByRole('button', { name: 'Reset progress' }))
    await user.click(screen.getByRole('button', { name: 'Cancel' }))
    expect(onResetProgress).not.toHaveBeenCalled()
  })

  it('the trophy room shows earned and locked badges', async () => {
    const { user } = setup(recordStars(emptyProgress(), 'bubble-1', 3))
    expect(screen.queryByRole('region', { name: 'Badges' })).toBeNull()

    await user.click(screen.getByRole('button', { name: /^Trophy room/ }))
    const badges = screen.getByRole('region', { name: 'Badges' })
    expect(badges).toHaveTextContent('★ First Win (earned)')
    expect(badges).toHaveTextContent('★ Perfect Run (earned)')
    expect(badges).toHaveTextContent('Race Winner (locked')

    await user.click(screen.getByRole('button', { name: 'Close' }))
    expect(screen.queryByRole('region', { name: 'Badges' })).toBeNull()
  })

  it('the trophy button tells how many badges are earned', () => {
    setup(recordStars(emptyProgress(), 'bubble-1', 3))
    expect(
      screen.getByRole('button', {
        name: `Trophy room, 2 of ${BADGES.length} earned`,
      }),
    ).toBeInTheDocument()
  })

  it('groups the levels into world cards', () => {
    setup()
    const bubble = screen.getByRole('region', { name: 'Bubble Sort' })
    expect(within(bubble).getAllByRole('button')).toHaveLength(3)
    expect(
      within(screen.getByRole('region', { name: 'Race' })).getAllByRole(
        'button',
      ),
    ).toHaveLength(3)
  })
})
