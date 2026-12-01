import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { EndPanel } from './EndPanel'

describe('EndPanel', () => {
  it('shows the title, the stars and the actions', () => {
    render(
      <EndPanel title="Level complete!" stars={2}>
        <button type="button">Play again</button>
      </EndPanel>,
    )
    expect(screen.getByText('Level complete!')).toBeInTheDocument()
    expect(screen.getByLabelText('2 of 3 stars')).toBeInTheDocument()
    expect(
      screen.getByRole('button', { name: 'Play again' }),
    ).toBeInTheDocument()
  })
})
