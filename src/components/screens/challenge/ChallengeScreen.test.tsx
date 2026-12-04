import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import type { ShareState } from '../../../schemas/share'
import { ChallengeScreen } from './ChallengeScreen'

const base: ShareState = {
  algo: 'bubble-sort',
  values: [2, 1, 3],
  order: 'asc',
  mode: 'be-the-algorithm',
}

describe('ChallengeScreen', () => {
  it('plays Be the algorithm on the shared puzzle', () => {
    render(<ChallengeScreen share={base} onBack={() => {}} />)
    expect(
      screen.getByRole('heading', { name: 'Challenge: Bubble Sort' }),
    ).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /^swap/i })).toBeInTheDocument()
    expect(screen.getByLabelText('Box 1: 2, comparing')).toBeInTheDocument()
  })

  it('plays Predict mode', () => {
    render(
      <ChallengeScreen
        share={{ ...base, mode: 'predict' }}
        onBack={() => {}}
      />,
    )
    expect(
      screen.getByText('What does the algorithm do first?'),
    ).toBeInTheDocument()
  })

  it('plays Beat the algorithm', () => {
    render(
      <ChallengeScreen
        share={{ ...base, mode: 'beat-the-algorithm' }}
        onBack={() => {}}
      />,
    )
    expect(screen.getByLabelText('Game stats')).toHaveTextContent(
      'Your swaps 0',
    )
  })

  it('shows an alert for an unknown algorithm', () => {
    render(
      <ChallengeScreen share={{ ...base, algo: 'nope' }} onBack={() => {}} />,
    )
    expect(screen.getByRole('alert')).toHaveTextContent('Unknown algorithm')
  })

  it('the back button leaves the challenge', async () => {
    const user = userEvent.setup()
    const onBack = vi.fn()
    render(<ChallengeScreen share={base} onBack={onBack} />)
    await user.click(screen.getByRole('button', { name: 'Back to map' }))
    expect(onBack).toHaveBeenCalledOnce()
  })

  it('plays merge sort in Be the algorithm', () => {
    render(
      <ChallengeScreen
        share={{ ...base, algo: 'merge-sort' }}
        onBack={() => {}}
      />,
    )
    expect(
      screen.getByRole('button', { name: /^take left/i }),
    ).toBeInTheDocument()
  })

  it('does not offer Beat the algorithm for merge sort', () => {
    render(
      <ChallengeScreen
        share={{ ...base, algo: 'merge-sort', mode: 'beat-the-algorithm' }}
        onBack={() => {}}
      />,
    )
    expect(screen.getByRole('alert')).toHaveTextContent('does not support')
  })

  it('plays quick sort in Predict', () => {
    render(
      <ChallengeScreen
        share={{ ...base, algo: 'quick-sort', mode: 'predict' }}
        onBack={() => {}}
      />,
    )
    expect(
      screen.getByText('What does the algorithm do first?'),
    ).toBeInTheDocument()
  })

  it('plays quick sort in Be the algorithm', () => {
    render(
      <ChallengeScreen
        share={{ ...base, algo: 'quick-sort' }}
        onBack={() => {}}
      />,
    )
    expect(
      screen.getByRole('button', { name: /^move left/i }),
    ).toBeInTheDocument()
  })

  it('does not offer Beat the algorithm for heap sort', () => {
    render(
      <ChallengeScreen
        share={{ ...base, algo: 'heap-sort', mode: 'beat-the-algorithm' }}
        onBack={() => {}}
      />,
    )
    expect(screen.getByRole('alert')).toHaveTextContent('does not support')
  })

  it('plays binary search in Be the algorithm with target', () => {
    render(
      <ChallengeScreen
        share={{
          algo: 'binary-search',
          values: [5, 12, 19, 27, 34],
          order: 'asc',
          mode: 'be-the-algorithm',
          target: 27,
        }}
        onBack={() => {}}
      />,
    )
    expect(
      screen.getByRole('heading', { name: 'Challenge: Binary Search' }),
    ).toBeInTheDocument()
    expect(
      screen.getByRole('button', { name: /^go right/i }),
    ).toBeInTheDocument()
  })

  it('rejects unsorted binary search shares and Beat for searching', () => {
    const { rerender } = render(
      <ChallengeScreen
        share={{
          algo: 'binary-search',
          values: [9, 2, 5],
          order: 'asc',
          mode: 'be-the-algorithm',
          target: 5,
        }}
        onBack={() => {}}
      />,
    )
    expect(screen.getByRole('alert')).toHaveTextContent(
      'requires a sorted list',
    )

    rerender(
      <ChallengeScreen
        share={{
          algo: 'linear-search',
          values: [9, 2, 5],
          order: 'asc',
          mode: 'beat-the-algorithm',
          target: 5,
        }}
        onBack={() => {}}
      />,
    )
    expect(screen.getByRole('alert')).toHaveTextContent('does not support')
  })
})
