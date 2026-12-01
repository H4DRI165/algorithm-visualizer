import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { PromptCard } from './PromptCard'

describe('PromptCard', () => {
  it('groups the title, question, controls and rule', () => {
    render(
      <PromptCard
        eyebrow="Compare neighbours"
        question="Should these two swap?"
        note="Rule: swap if bigger."
      >
        <button type="button">Swap</button>
      </PromptCard>,
    )
    const card = screen.getByRole('region', { name: 'Your move' })
    expect(card).toHaveTextContent('Compare neighbours')
    expect(card).toHaveTextContent('Should these two swap?')
    expect(card).toHaveTextContent('Rule: swap if bigger.')
    expect(screen.getByRole('button', { name: 'Swap' })).toBeInTheDocument()
  })

  it('works without a title or a rule', () => {
    render(
      <PromptCard question="Pick one">
        <button type="button">Go</button>
      </PromptCard>,
    )
    expect(screen.getByText('Pick one')).toBeInTheDocument()
  })
})
